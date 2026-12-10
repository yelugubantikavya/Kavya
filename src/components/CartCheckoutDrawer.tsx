import { FormEvent, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import { CartItem, DeliveryAddress, Order, PaymentMethod } from '../types/store';
import {
  FREE_DELIVERY_THRESHOLD,
  STANDARD_DELIVERY_FEE,
  formatINR,
  getDeliveryEstimate,
  validatePromoCode,
} from '../utils/format';
import { ProductVisual } from './ProductVisual';

export type DrawerMode = 'cart' | 'address' | 'payment' | 'confirmed';

interface CartCheckoutDrawerProps {
  open: boolean;
  initialMode: DrawerMode;
  items: CartItem[];
  savedAddress: DeliveryAddress;
  pincode: string;
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onSaveForLater: (item: CartItem) => void;
  onPlaceOrder: (payload: {
    address: DeliveryAddress;
    paymentMethod: PaymentMethod;
    paymentSummary: string;
    couponCode?: string;
    couponDiscount: number;
    deliveryFee: number;
    mrpTotal: number;
    productDiscount: number;
    total: number;
  }) => Order;
  onTrackOrder: () => void;
  onBrowseStore: () => void;
}

export function CartCheckoutDrawer({
  open,
  initialMode,
  items,
  savedAddress,
  pincode,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onSaveForLater,
  onPlaceOrder,
  onTrackOrder,
  onBrowseStore,
}: CartCheckoutDrawerProps) {
  const [mode, setMode] = useState<DrawerMode>(initialMode);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string>('');
  const [promoMessage, setPromoMessage] = useState<{ text: string; valid: boolean } | null>(null);
  const [address, setAddress] = useState<DeliveryAddress>({
    ...savedAddress,
    pincode: savedAddress.pincode || pincode,
  });
  const [addressError, setAddressError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [upiId, setUpiId] = useState('kavya@upi');
  const [cardLastFour, setCardLastFour] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (open) {
      setMode(initialMode === 'address' && items.length === 0 ? 'cart' : initialMode);
      setAddress((prev) => ({
        ...prev,
        ...savedAddress,
        pincode: savedAddress.pincode || pincode || prev.pincode,
      }));
      setAddressError('');
      setPaymentError('');
    }
  }, [open, initialMode, items.length, savedAddress, pincode]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const mrpTotal = items.reduce((sum, item) => sum + item.mrp * item.quantity, 0);
    const productDiscount = Math.max(0, mrpTotal - subtotal);
    const promoResult = appliedPromo ? validatePromoCode(appliedPromo, subtotal) : null;
    const couponDiscount = promoResult?.valid ? promoResult.discount : 0;
    const deliveryFee =
      items.length === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
    const total = Math.max(0, subtotal - couponDiscount + deliveryFee);
    const freeDeliveryGap = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
    const codSupported = items.every((i) => i.codEligible);
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    return {
      subtotal,
      mrpTotal,
      productDiscount,
      couponDiscount,
      couponCode: promoResult?.valid ? promoResult.code : undefined,
      deliveryFee,
      total,
      freeDeliveryGap,
      codSupported,
      itemCount,
    };
  }, [appliedPromo, items]);

  if (!open) return null;

  const handleApplyPromo = (e: FormEvent) => {
    e.preventDefault();
    const result = validatePromoCode(promoInput, totals.subtotal);
    if (result.valid) {
      setAppliedPromo(result.code);
      setPromoInput(result.code);
      setPromoMessage({ text: result.message, valid: true });
    } else {
      setAppliedPromo('');
      setPromoMessage({ text: result.message, valid: false });
    }
  };

  const handleAddressContinue = (e: FormEvent) => {
    e.preventDefault();
    if (!address.fullName.trim()) {
      setAddressError('Enter recipient full name.');
      return;
    }
    if (!/^\d{10}$/.test(address.phone.replace(/\D/g, ''))) {
      setAddressError('Enter a valid 10-digit mobile number.');
      return;
    }
    if (!address.line1.trim() || !address.city.trim() || !address.state.trim()) {
      setAddressError('Complete street address, city, and state.');
      return;
    }
    if (!/^\d{5,6}$/.test(address.pincode.trim())) {
      setAddressError('Enter a valid 6-digit postal PIN code.');
      return;
    }
    setAddressError('');
    if (!totals.codSupported && paymentMethod === 'cod') {
      setPaymentMethod('upi');
    }
    setMode('payment');
  };

  const handleConfirmPayment = (e: FormEvent) => {
    e.preventDefault();
    let paymentSummary = 'Cash on Delivery';

    if (paymentMethod === 'upi') {
      if (!/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
        setPaymentError('Enter a valid UPI ID (for example name@upi).');
        return;
      }
      paymentSummary = `UPI · ${upiId.trim()}`;
    } else if (paymentMethod === 'card') {
      const digits = cardLastFour.replace(/\D/g, '');
      if (digits.length < 4) {
        setPaymentError('Enter at least the last 4 digits for this sample checkout.');
        return;
      }
      paymentSummary = `Card ending ${digits.slice(-4)}`;
    } else if (!totals.codSupported) {
      setPaymentError('One or more items in your bag require prepaid payment.');
      return;
    }

    setPaymentError('');
    const created = onPlaceOrder({
      address: {
        ...address,
        fullName: address.fullName.trim(),
        phone: address.phone.replace(/\D/g, '').slice(0, 10),
        line1: address.line1.trim(),
        line2: address.line2.trim(),
        city: address.city.trim(),
        state: address.state.trim(),
        pincode: address.pincode.trim(),
      },
      paymentMethod,
      paymentSummary,
      couponCode: totals.couponCode,
      couponDiscount: totals.couponDiscount,
      deliveryFee: totals.deliveryFee,
      mrpTotal: totals.mrpTotal,
      productDiscount: totals.productDiscount,
      total: totals.total,
    });
    setConfirmedOrder(created);
    setAppliedPromo('');
    setPromoInput('');
    setPromoMessage(null);
    setMode('confirmed');
  };

  const addressEstimate = getDeliveryEstimate(address.pincode);

  const titleMap: Record<DrawerMode, string> = {
    cart: `Your cart (${totals.itemCount})`,
    address: 'Delivery address',
    payment: 'Payment method',
    confirmed: 'Order confirmed',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={titleMap[mode]}
    >
      <div className="fixed inset-0 bg-slate-950/45" onClick={onClose} />

      <div className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            {(mode === 'address' || mode === 'payment') && (
              <button
                type="button"
                aria-label="Go back"
                onClick={() => setMode(mode === 'payment' ? 'address' : 'cart')}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-slate-600 hover:bg-slate-100"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h2 className="font-display text-lg font-bold tracking-tight text-slate-950 tabular-nums">
              {titleMap[mode]}
            </h2>
          </div>

          <button
            type="button"
            aria-label="Close drawer"
            onClick={onClose}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step Indicator during Checkout */}
        {(mode === 'address' || mode === 'payment') && (
          <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50 px-6 py-2.5 text-xs">
            <span className={mode === 'address' ? 'font-semibold text-[#FB641B]' : 'text-slate-600'}>
              1. Address
            </span>
            <span className="text-slate-300" aria-hidden="true">/</span>
            <span className={mode === 'payment' ? 'font-semibold text-[#FB641B]' : 'text-slate-400'}>
              2. Payment
            </span>
            <span className="text-slate-300" aria-hidden="true">/</span>
            <span className="text-slate-400">3. Receipt</span>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {mode === 'cart' && items.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Your shopping cart is empty
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-slate-500">
                Add electronics, clothing, footwear, or home essentials to get started.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseStore();
                }}
                className="mt-5 h-10 cursor-pointer rounded-md bg-[#FB641B] px-5 text-sm font-medium text-white hover:bg-[#E0520B]"
              >
                Browse collection
              </button>
            </div>
          )}

          {mode === 'cart' && items.length > 0 && (
            <div className="space-y-6">
              {/* Free shipping note */}
              <p className="border-b border-slate-100 pb-3 text-xs tabular-nums text-slate-600">
                {totals.freeDeliveryGap === 0 ? (
                  <span className="font-medium text-[#0F7B43]">
                    Your order qualifies for free standard delivery.
                  </span>
                ) : (
                  <>
                    Add <span className="font-semibold text-slate-900">{formatINR(totals.freeDeliveryGap)}</span> more for free delivery.
                  </>
                )}
              </p>

              {/* Itemized List */}
              <ul className="divide-y divide-slate-200/80">
                {items.map((item) => (
                  <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                    <ProductVisual
                      title={item.title}
                      imageUrl={item.imageUrl}
                      vectorKind={item.vectorKind}
                      colorHex={item.colorHex}
                      accentHex={item.accentHex}
                      className="h-20 w-24 shrink-0 rounded-md"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-500">{item.brand}</p>
                      <h3 className="truncate text-sm font-semibold text-slate-950">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {item.colorName} · {item.sizeLabel}
                      </p>
                      {item.addonsLabel && (
                        <p className="mt-0.5 text-xs font-medium text-[#0F7B43]">
                          {item.addonsLabel}
                        </p>
                      )}
                      <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                        <span className="text-sm font-bold text-slate-950">
                          {formatINR(item.price * item.quantity)}
                        </span>
                        {item.mrp > item.price && (
                          <span className="text-xs text-slate-400 line-through">
                            {formatINR(item.mrp * item.quantity)}
                          </span>
                        )}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-md border border-slate-200">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.title}`}
                            onClick={() => onUpdateQuantity(item.key, -1)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-slate-600 hover:bg-slate-50"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold tabular-nums text-slate-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.title}`}
                            onClick={() => onUpdateQuantity(item.key, 1)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-slate-600 hover:bg-slate-50"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-3 text-xs">
                          <button
                            type="button"
                            onClick={() => onSaveForLater(item)}
                            className="cursor-pointer font-medium text-slate-600 hover:text-[#FB641B]"
                          >
                            Save for later
                          </button>
                          <button
                            type="button"
                            aria-label={`Remove ${item.title}`}
                            onClick={() => onRemoveItem(item.key)}
                            className="inline-flex cursor-pointer items-center gap-1 text-slate-500 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Promo Code */}
              <div className="border-t border-slate-200 pt-5">
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value.toUpperCase());
                      setPromoMessage(null);
                    }}
                    placeholder="Coupon code (KART500 or WELCOME10)"
                    aria-label="Coupon code"
                    className="h-10 min-w-0 flex-1 rounded-md border border-slate-300 px-3 font-mono text-xs uppercase text-slate-900 placeholder:font-sans placeholder:normal-case focus:border-[#FB641B] focus:outline-none"
                  />
                  {appliedPromo ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedPromo('');
                        setPromoInput('');
                        setPromoMessage(null);
                      }}
                      className="h-10 cursor-pointer rounded-md border border-slate-300 px-4 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="h-10 cursor-pointer rounded-md border border-slate-300 px-4 text-xs font-semibold text-slate-900 hover:bg-slate-50"
                    >
                      Apply
                    </button>
                  )}
                </form>
                {promoMessage && (
                  <p
                    className={`mt-2 text-xs ${
                      promoMessage.valid ? 'text-[#0F7B43]' : 'text-red-600'
                    }`}
                  >
                    {promoMessage.text}
                  </p>
                )}
              </div>

              {/* Price Breakdown */}
              <dl className="space-y-2 border-t border-slate-200 pt-5 text-sm tabular-nums">
                <div className="flex justify-between text-slate-600">
                  <dt>Total MRP</dt>
                  <dd>{formatINR(totals.mrpTotal)}</dd>
                </div>
                {totals.productDiscount > 0 && (
                  <div className="flex justify-between text-[#0F7B43]">
                    <dt>Discount on MRP</dt>
                    <dd>−{formatINR(totals.productDiscount)}</dd>
                  </div>
                )}
                {totals.couponDiscount > 0 && (
                  <div className="flex justify-between text-[#0F7B43]">
                    <dt>Coupon ({totals.couponCode})</dt>
                    <dd>−{formatINR(totals.couponDiscount)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <dt>Delivery fee</dt>
                  <dd className={totals.deliveryFee === 0 ? 'font-medium text-[#0F7B43]' : ''}>
                    {totals.deliveryFee === 0 ? 'Free' : formatINR(totals.deliveryFee)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-950">
                  <dt>Total payable</dt>
                  <dd>{formatINR(totals.total)}</dd>
                </div>
              </dl>
            </div>
          )}

          {mode === 'address' && (
            <form id="checkout-address-form" onSubmit={handleAddressContinue} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700">Full name</label>
                <input
                  type="text"
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                  placeholder="Recipient name"
                  className="mt-1.5 h-10 w-full rounded-md border border-slate-300 px-3 text-sm focus:border-[#FB641B] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Mobile number</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={address.phone}
                    onChange={(e) =>
                      setAddress({ ...address, phone: e.target.value.replace(/\D/g, '') })
                    }
                    placeholder="10-digit mobile"
                    className="mt-1.5 h-10 w-full rounded-md border border-slate-300 px-3 text-sm tabular-nums focus:border-[#FB641B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">PIN code</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={address.pincode}
                    onChange={(e) =>
                      setAddress({ ...address, pincode: e.target.value.replace(/\D/g, '') })
                    }
                    placeholder="560001"
                    className="mt-1.5 h-10 w-full rounded-md border border-slate-300 px-3 text-sm tabular-nums focus:border-[#FB641B] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  House, building, street
                </label>
                <input
                  type="text"
                  value={address.line1}
                  onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                  placeholder="Flat 4B, 12th Main Road"
                  className="mt-1.5 h-10 w-full rounded-md border border-slate-300 px-3 text-sm focus:border-[#FB641B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Landmark (optional)
                </label>
                <input
                  type="text"
                  value={address.line2}
                  onChange={(e) => setAddress({ ...address, line2: e.target.value })}
                  placeholder="Near park or metro station"
                  className="mt-1.5 h-10 w-full rounded-md border border-slate-300 px-3 text-sm focus:border-[#FB641B] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">City</label>
                  <input
                    type="text"
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    placeholder="Bengaluru"
                    className="mt-1.5 h-10 w-full rounded-md border border-slate-300 px-3 text-sm focus:border-[#FB641B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">State</label>
                  <input
                    type="text"
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    placeholder="Karnataka"
                    className="mt-1.5 h-10 w-full rounded-md border border-slate-300 px-3 text-sm focus:border-[#FB641B] focus:outline-none"
                  />
                </div>
              </div>

              {addressEstimate.valid && (
                <p className="border-t border-slate-100 pt-3 text-xs text-[#0F7B43]">
                  Estimated delivery to {addressEstimate.cityHint}: {addressEstimate.dateLabel}
                </p>
              )}
              {addressError && <p className="text-xs font-medium text-red-600">{addressError}</p>}
            </form>
          )}

          {mode === 'payment' && (
            <form id="checkout-payment-form" onSubmit={handleConfirmPayment} className="space-y-5">
              <div className="border-b border-slate-200 pb-4 text-xs text-slate-600">
                <p className="font-semibold text-slate-900">Delivering to {address.fullName}</p>
                <p className="mt-0.5">
                  {address.line1}
                  {address.line2 ? `, ${address.line2}` : ''}, {address.city}, {address.state}{' '}
                  {address.pincode} · {address.phone}
                </p>
              </div>

              <div className="space-y-3">
                {/* UPI */}
                <label
                  className={`block cursor-pointer rounded-lg border p-4 transition-colors ${
                    paymentMethod === 'upi' ? 'border-[#FB641B] bg-[#FFF4EE]/60' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'upi'}
                      onChange={() => {
                        setPaymentMethod('upi');
                        setPaymentError('');
                      }}
                      className="h-4 w-4 accent-[#FB641B]"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-950">UPI</p>
                      <p className="text-xs text-slate-500">GPay, PhonePe, Paytm, or BHIM handle</p>
                    </div>
                  </div>
                  {paymentMethod === 'upi' && (
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="yourname@upi"
                      aria-label="UPI ID"
                      className="mt-3 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm focus:border-[#FB641B] focus:outline-none"
                    />
                  )}
                </label>

                {/* Card */}
                <label
                  className={`block cursor-pointer rounded-lg border p-4 transition-colors ${
                    paymentMethod === 'card'
                      ? 'border-[#FB641B] bg-[#FFF4EE]/60'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'card'}
                      onChange={() => {
                        setPaymentMethod('card');
                        setPaymentError('');
                      }}
                      className="h-4 w-4 accent-[#FB641B]"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-950">Credit or debit card</p>
                      <p className="text-xs text-slate-500">Demo confirmation — do not enter real card numbers</p>
                    </div>
                  </div>
                  {paymentMethod === 'card' && (
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={cardLastFour}
                      onChange={(e) => setCardLastFour(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter any 4 demo digits (e.g. 4242)"
                      aria-label="Last 4 digits of demo card"
                      className="mt-3 h-10 w-full rounded-md border border-slate-300 bg-white px-3 font-mono text-sm tabular-nums focus:border-[#FB641B] focus:outline-none"
                    />
                  )}
                </label>

                {/* Cash on Delivery */}
                <label
                  className={`block rounded-lg border p-4 transition-colors ${
                    !totals.codSupported
                      ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60'
                      : paymentMethod === 'cod'
                        ? 'cursor-pointer border-[#FB641B] bg-[#FFF4EE]/60'
                        : 'cursor-pointer border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      disabled={!totals.codSupported}
                      checked={paymentMethod === 'cod'}
                      onChange={() => {
                        setPaymentMethod('cod');
                        setPaymentError('');
                      }}
                      className="h-4 w-4 accent-[#FB641B]"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-950">Cash on Delivery</p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {totals.codSupported
                          ? `Pay ${formatINR(totals.total)} via cash or UPI scan upon arrival · ${
                              totals.deliveryFee === 0 ? 'Free delivery' : `Includes ${formatINR(totals.deliveryFee)} shipping`
                            }`
                          : 'Unavailable for laptops or high-value electronics in this cart.'}
                      </p>
                    </div>
                  </div>
                </label>
              </div>

              {paymentError && <p className="text-xs font-medium text-red-600">{paymentError}</p>}

              <dl className="space-y-2 border-t border-slate-200 pt-4 text-sm tabular-nums">
                <div className="flex justify-between text-slate-600">
                  <dt>Items ({totals.itemCount})</dt>
                  <dd>{formatINR(totals.subtotal)}</dd>
                </div>
                {totals.couponDiscount > 0 && (
                  <div className="flex justify-between text-[#0F7B43]">
                    <dt>Coupon ({totals.couponCode})</dt>
                    <dd>−{formatINR(totals.couponDiscount)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <dt>Delivery</dt>
                  <dd className={totals.deliveryFee === 0 ? 'text-[#0F7B43]' : ''}>
                    {totals.deliveryFee === 0 ? 'Free' : formatINR(totals.deliveryFee)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2.5 font-bold text-slate-950">
                  <dt>Amount payable</dt>
                  <dd>{formatINR(totals.total)}</dd>
                </div>
              </dl>
            </form>
          )}

          {mode === 'confirmed' && confirmedOrder && (
            <div className="space-y-6 py-4">
              <div>
                <CheckCircle2 className="h-9 w-9 text-[#0F7B43]" strokeWidth={1.8} />
                <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-slate-950">
                  Order #{confirmedOrder.id} Confirmed — Preparing Shipment
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Estimated arrival: <span className="font-medium text-slate-900">{confirmedOrder.estimatedDelivery}</span> ·{' '}
                  {confirmedOrder.paymentSummary}
                </p>
              </div>

              <div className="border-t border-b border-slate-200 py-4 text-xs text-slate-600">
                <p className="font-semibold text-slate-900">Shipping to</p>
                <p className="mt-1">
                  {confirmedOrder.address.fullName} · {confirmedOrder.address.phone}
                </p>
                <p className="mt-0.5">
                  {confirmedOrder.address.line1}
                  {confirmedOrder.address.line2 ? `, ${confirmedOrder.address.line2}` : ''},{' '}
                  {confirmedOrder.address.city}, {confirmedOrder.address.state}{' '}
                  {confirmedOrder.address.pincode}
                </p>
              </div>

              <ul className="space-y-3 text-sm">
                {confirmedOrder.items.map((item) => (
                  <li key={item.key} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">{item.title}</p>
                      <p className="text-xs text-slate-500">
                        {item.colorName} · {item.sizeLabel} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold tabular-nums text-slate-900 shrink-0">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-base font-bold tabular-nums text-slate-950">
                <span>Total</span>
                <span>{formatINR(confirmedOrder.total)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer CTA */}
        {mode === 'cart' && items.length > 0 && (
          <div className="border-t border-slate-200 bg-white px-6 py-4">
            <button
              type="button"
              onClick={() => setMode('address')}
              className="h-12 w-full cursor-pointer rounded-md bg-[#FB641B] text-sm font-semibold text-white tabular-nums transition-colors hover:bg-[#E0520B]"
            >
              Proceed to checkout · {formatINR(totals.total)}
            </button>
          </div>
        )}

        {mode === 'address' && (
          <div className="border-t border-slate-200 bg-white px-6 py-4">
            <button
              type="submit"
              form="checkout-address-form"
              className="h-12 w-full cursor-pointer rounded-md bg-[#FB641B] text-sm font-semibold text-white transition-colors hover:bg-[#E0520B]"
            >
              Continue to payment
            </button>
          </div>
        )}

        {mode === 'payment' && (
          <div className="border-t border-slate-200 bg-white px-6 py-4">
            <button
              type="submit"
              form="checkout-payment-form"
              className="h-12 w-full cursor-pointer rounded-md bg-[#FB641B] text-sm font-semibold text-white tabular-nums transition-colors hover:bg-[#E0520B]"
            >
              {paymentMethod === 'cod'
                ? `Place COD order · ${formatINR(totals.total)}`
                : `Confirm order · ${formatINR(totals.total)}`}
            </button>
          </div>
        )}

        {mode === 'confirmed' && (
          <div className="grid grid-cols-2 gap-3 border-t border-slate-200 bg-white px-6 py-4">
            <button
              type="button"
              onClick={() => {
                onClose();
                onTrackOrder();
              }}
              className="h-11 cursor-pointer rounded-md bg-[#FB641B] text-sm font-semibold text-white hover:bg-[#E0520B]"
            >
              Track order
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBrowseStore();
              }}
              className="h-11 cursor-pointer rounded-md border border-slate-300 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Continue shopping
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
