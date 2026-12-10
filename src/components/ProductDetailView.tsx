import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Copy,
  Heart,
  Ruler,
  Scale,
  Star,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { DEPARTMENT_META } from '../data/catalog';
import { Department, Product, ProductReview } from '../types/store';
import { FREE_DELIVERY_THRESHOLD, formatINR, getDeliveryEstimate, getDiscountPercent } from '../utils/format';
import { ProductCard } from './ProductCard';
import { ProductVisual, VisualAngle } from './ProductVisual';

export interface PurchaseAddons {
  priceAdjustment: number;
  addonsLabel?: string;
}

interface ProductDetailViewProps {
  product: Product;
  allProducts: Product[];
  savedIds: string[];
  compareIds: string[];
  pincode: string;
  onUpdatePincode: (pin: string) => void;
  onGoHome: () => void;
  onSelectDepartment: (department: Department) => void;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (
    product: Product,
    colorIndex: number,
    sizeIndex: number,
    addons?: PurchaseAddons
  ) => void;
  onBuyNow: (
    product: Product,
    colorIndex: number,
    sizeIndex: number,
    addons?: PurchaseAddons
  ) => void;
  onQuickAdd: (product: Product) => void;
  onToggleSave: (productId: string) => void;
  onToggleCompare: (productId: string) => void;
  onAddReview: (productId: string, review: Omit<ProductReview, 'id' | 'date' | 'verified'>) => void;
}

const ANGLES: { id: VisualAngle; label: string }[] = [
  { id: 'studio', label: 'Studio view' },
  { id: 'detail', label: 'Detail crop' },
  { id: 'profile', label: 'Close angle' },
];

type ExchangeTier = 'none' | 'standard' | 'flagship';

export function ProductDetailView({
  product,
  allProducts,
  savedIds,
  compareIds,
  pincode,
  onUpdatePincode,
  onGoHome,
  onSelectDepartment,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
  onQuickAdd,
  onToggleSave,
  onToggleCompare,
  onAddReview,
}: ProductDetailViewProps) {
  const firstInStockSize = Math.max(
    0,
    product.sizes.findIndex((s) => s.inStock)
  );
  const [colorIndex, setColorIndex] = useState(0);
  const [sizeIndex, setSizeIndex] = useState(firstInStockSize);
  const [activeAngle, setActiveAngle] = useState<VisualAngle>('studio');
  const [zoomed, setZoomed] = useState(false);

  // Category-specific controls: Exchange (Mobiles), Protection (Mobiles/Electronics), EMI tenor
  const [exchangeTier, setExchangeTier] = useState<ExchangeTier>('none');
  const [includeProtection, setIncludeProtection] = useState(false);
  const [emiMonths, setEmiMonths] = useState<3 | 6 | 9>(6);

  const [pinInput, setPinInput] = useState(pincode);
  const [pinError, setPinError] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [starFilter, setStarFilter] = useState<number>(0);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewCity, setReviewCity] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    setColorIndex(0);
    setSizeIndex(Math.max(0, product.sizes.findIndex((s) => s.inStock)));
    setActiveAngle('studio');
    setZoomed(false);
    setExchangeTier('none');
    setIncludeProtection(false);
    setEmiMonths(6);
    setStarFilter(0);
    setReviewFormOpen(false);
  }, [product.id, product.sizes]);

  useEffect(() => {
    setPinInput(pincode);
  }, [pincode]);

  const activeColor = product.colors[colorIndex] ?? product.colors[0];
  const activeSize = product.sizes[sizeIndex] ?? product.sizes[0];
  const baseUnitPrice = product.price + (activeSize?.priceDelta ?? 0);
  const baseUnitMrp = product.mrp + (activeSize?.priceDelta ?? 0);

  const exchangeValue = useMemo(() => {
    if (!product.exchangeMaxValue || exchangeTier === 'none') return 0;
    if (exchangeTier === 'standard') return Math.round((product.exchangeMaxValue * 0.45) / 100) * 100;
    return product.exchangeMaxValue;
  }, [exchangeTier, product.exchangeMaxValue]);

  const protectionCost =
    includeProtection && product.protectionPlan ? product.protectionPlan.price : 0;

  const finalPrice = Math.max(199, baseUnitPrice - exchangeValue + protectionCost);
  const discount = getDiscountPercent(baseUnitPrice, baseUnitMrp);
  const isSaved = savedIds.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const canPurchase = product.inStock && Boolean(activeSize?.inStock);
  const deliveryEstimate = useMemo(() => getDeliveryEstimate(pincode), [pincode]);

  const showEmi =
    (product.department === 'mobiles' ||
      product.department === 'electronics' ||
      product.department === 'appliances' ||
      product.department === 'furniture') &&
    baseUnitPrice >= 5000;

  const currentAddons = useMemo<PurchaseAddons | undefined>(() => {
    const parts: string[] = [];
    if (exchangeValue > 0) {
      parts.push(`Exchange −${formatINR(exchangeValue)}`);
    }
    if (protectionCost > 0 && product.protectionPlan) {
      parts.push(`${product.protectionPlan.label} (+${formatINR(protectionCost)})`);
    }
    if (parts.length === 0) return undefined;
    return {
      priceAdjustment: finalPrice - baseUnitPrice,
      addonsLabel: parts.join(' · '),
    };
  }, [baseUnitPrice, exchangeValue, finalPrice, product.protectionPlan, protectionCost]);

  // Fashion "Complete the look" companion items
  const fashionPairing = useMemo(() => {
    if (product.department !== 'fashion') return [];
    return allProducts
      .filter(
        (p) =>
          p.department === 'fashion' &&
          p.id !== product.id &&
          p.subcategory !== product.subcategory &&
          p.inStock
      )
      .slice(0, 2);
  }, [allProducts, product.department, product.id, product.subcategory]);

  const relatedProducts = useMemo(() => {
    const sameDept = allProducts.filter(
      (p) => p.department === product.department && p.id !== product.id
    );
    if (sameDept.length >= 3) return sameDept.slice(0, 3);
    const others = allProducts.filter(
      (p) => p.department !== product.department && p.id !== product.id
    );
    return [...sameDept, ...others].slice(0, 3);
  }, [allProducts, product.department, product.id]);

  const filteredReviews = useMemo(() => {
    if (starFilter === 0) return product.reviews;
    return product.reviews.filter((r) => r.rating === starFilter);
  }, [product.reviews, starFilter]);

  const ratingBreakdown = useMemo(() => {
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    product.reviews.forEach((r) => {
      counts[r.rating] = (counts[r.rating] ?? 0) + 1;
    });
    const total = product.reviews.length || 1;
    return [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: counts[star],
      percent: Math.round((counts[star] / total) * 100),
    }));
  }, [product.reviews]);

  const handlePinCheck = (e: FormEvent) => {
    e.preventDefault();
    const res = getDeliveryEstimate(pinInput);
    if (!res.valid) {
      setPinError(res.message ?? 'Enter a valid 6-digit PIN code.');
      return;
    }
    setPinError('');
    onUpdatePincode(pinInput.trim());
  };

  const handleCopyCode = (code: string) => {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(code);
    }
    setCopiedCode(code);
    window.setTimeout(() => setCopiedCode(null), 1600);
  };

  const handleAdd = () => {
    if (!canPurchase) return;
    onAddToCart(product, colorIndex, sizeIndex, currentAddons);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  const handleSubmitReview = (e: FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewTitle.trim() || !reviewComment.trim()) {
      setReviewError('Please fill in your name, review headline, and feedback.');
      return;
    }
    onAddReview(product.id, {
      author: reviewAuthor.trim(),
      city: reviewCity.trim() || 'India',
      rating: reviewRating,
      title: reviewTitle.trim(),
      comment: reviewComment.trim(),
    });
    setReviewAuthor('');
    setReviewCity('');
    setReviewRating(5);
    setReviewTitle('');
    setReviewComment('');
    setReviewError('');
    setReviewFormOpen(false);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-12">
      {/* Breadcrumb + Back */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 min-w-0">
          <button type="button" onClick={onGoHome} className="cursor-pointer hover:text-slate-900 shrink-0">
            Home
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <button
            type="button"
            onClick={() => onSelectDepartment(product.department)}
            className="cursor-pointer hover:text-slate-900 shrink-0"
          >
            {DEPARTMENT_META[product.department].label}
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span className="truncate font-medium text-slate-800">{product.title}</span>
        </nav>

        <button
          type="button"
          onClick={() => onSelectDepartment(product.department)}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-950 whitespace-nowrap"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to {DEPARTMENT_META[product.department].label}</span>
        </button>
      </div>

      {/* Main Split: Sticky Left Gallery + Sticky Right Contiguous Purchase Module */}
      <section className="mt-6 grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
        {/* Left: Sticky Gallery */}
        <div className="lg:sticky lg:top-[84px] lg:col-span-7">
          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-[#EBEEF3]">
            <div className="aspect-[4/3] w-full">
              <button
                type="button"
                onClick={() => setZoomed((prev) => !prev)}
                aria-label={zoomed ? 'Zoom out product image' : 'Zoom in product image'}
                className={`block h-full w-full ${zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
              >
                <ProductVisual
                  title={`${product.title} in ${activeColor?.name ?? 'default finish'}`}
                  imageUrl={product.imageUrl}
                  vectorKind={product.vectorKind}
                  colorHex={activeColor?.hex}
                  accentHex={activeColor?.accentHex}
                  angle={activeAngle}
                  zoomed={zoomed}
                  className="h-full w-full"
                />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setZoomed((prev) => !prev)}
              className="absolute bottom-4 right-4 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md bg-white/92 px-3 text-xs font-medium text-slate-800 backdrop-blur-xs transition-colors hover:bg-white"
            >
              {zoomed ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
              <span>{zoomed ? 'Reset zoom' : 'Inspect'}</span>
            </button>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-3">
            {ANGLES.map((item) => {
              const active = activeAngle === item.id && !zoomed;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setZoomed(false);
                    setActiveAngle(item.id);
                  }}
                  className={`group overflow-hidden rounded-lg border text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-[#FB641B] bg-white'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#EBEEF3]">
                    <ProductVisual
                      title={`${product.title} ${item.label}`}
                      imageUrl={product.imageUrl}
                      vectorKind={product.vectorKind}
                      colorHex={activeColor?.hex}
                      accentHex={activeColor?.accentHex}
                      angle={item.id}
                      className="h-full w-full"
                    />
                  </div>
                  <span className="block truncate px-2.5 py-1.5 text-xs font-medium text-slate-600">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:sticky lg:top-[84px] lg:col-span-5">
          <div className="flex items-start justify-between gap-4">
            <p className="text-xs font-medium text-slate-500">
              {product.brand} · {product.subcategory}
              {product.occasion ? ` · ${product.occasion}` : ''}
              {product.collectionMeta ? ` · ${product.collectionMeta}` : ''}
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onToggleCompare(product.id)}
                aria-label={isCompared ? 'Remove from comparison' : 'Add to comparison'}
                aria-pressed={isCompared}
                className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  isCompared
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                }`}
              >
                <Scale className="h-3.5 w-3.5" />
                <span>{isCompared ? 'Comparing' : 'Compare'}</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleSave(product.id)}
                aria-label={isSaved ? 'Remove from saved items' : 'Save item'}
                aria-pressed={isSaved}
                className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md transition-colors ${
                  isSaved
                    ? 'bg-[#FFF4EE] text-[#FB641B]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                }`}
              >
                <Heart className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>

          <h1 className="mt-2 font-display text-2xl font-bold leading-tight tracking-tight text-slate-950 [text-wrap:balance]">
            {product.title}
          </h1>

          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
            <a
              href="#customer-reviews"
              className="inline-flex items-center gap-1 font-medium text-slate-800 hover:text-[#FB641B]"
            >
              <Star className="h-3.5 w-3.5 text-amber-500" fill="currentColor" strokeWidth={0} />
              <span>{product.rating.toFixed(1)}</span>
              <span className="font-normal text-slate-500">
                ({product.reviewCount.toLocaleString('en-IN')} ratings)
              </span>
            </a>
            <span aria-hidden="true">·</span>
            {canPurchase ? (
              <span className="font-medium text-[#0F7B43]">
                {product.stockCount <= 6 ? `Only ${product.stockCount} left in stock` : 'In stock'}
              </span>
            ) : (
              <span className="font-medium text-red-700">Currently out of stock</span>
            )}
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-600">{product.shortDescription}</p>

          {/* Price Block */}
          <div className="mt-5 border-t border-slate-100 pt-5 tabular-nums">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="font-display text-3xl font-bold tracking-tight text-slate-950">
                {formatINR(finalPrice)}
              </span>
              {discount > 0 && (
                <>
                  <span className="text-sm text-slate-400 line-through">
                    {formatINR(baseUnitMrp)}
                  </span>
                  <span className="text-sm font-semibold text-[#0F7B43]">{discount}% off</span>
                </>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Inclusive of all taxes ·{' '}
              {finalPrice >= FREE_DELIVERY_THRESHOLD ? 'Free delivery' : 'Standard shipping ₹79'}
              {exchangeValue > 0 ? ` · Includes ${formatINR(exchangeValue)} exchange` : ''}
            </p>
          </div>

          {/* Color Variant Selector */}
          <div className="mt-6">
            <p className="text-xs text-slate-600">
              Finish: <span className="font-semibold text-slate-950">{activeColor?.name}</span>
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
              {product.colors.map((color, idx) => {
                const selected = idx === colorIndex;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setColorIndex(idx)}
                    aria-label={`Select color ${color.name}`}
                    aria-pressed={selected}
                    className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      selected
                        ? 'border-[#FB641B] bg-[#FFF4EE] text-slate-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <svg className="h-4 w-4 shrink-0" viewBox="0 0 16 16" aria-hidden="true">
                      <circle cx="8" cy="8" r="7" fill={color.hex} stroke="#94A3B8" strokeWidth="1" />
                    </svg>
                    <span>{color.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size / Storage / Configuration Selector */}
          <div className="mt-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-slate-600">
                {product.sizeLabel}:{' '}
                <span className="font-semibold text-slate-950">{activeSize?.label}</span>
              </p>
              {product.hasSizeGuide && (
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#FB641B] hover:underline"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  <span>Size guide</span>
                </button>
              )}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {product.sizes.map((size, idx) => {
                const selected = idx === sizeIndex;
                return (
                  <button
                    key={size.label}
                    type="button"
                    disabled={!size.inStock}
                    onClick={() => setSizeIndex(idx)}
                    className={`h-10 min-w-[52px] rounded-md border px-3 text-xs font-medium tabular-nums transition-colors whitespace-nowrap ${
                      !size.inStock
                        ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400 line-through'
                        : selected
                          ? 'cursor-pointer border-[#FB641B] bg-[#FFF4EE] text-[#B93E06]'
                          : 'cursor-pointer border-slate-300 bg-white text-slate-800 hover:border-slate-500'
                    }`}
                  >
                    {size.label}
                  </button>
                );
              })}
            </div>
            {product.fitNote && (
              <p className="mt-2 text-xs text-slate-500">{product.fitNote}</p>
            )}
          </div>

          {/* Mobiles Trade-In / Exchange Estimator */}
          {product.department === 'mobiles' && product.exchangeMaxValue && (
            <div className="mt-5 border-t border-slate-200 pt-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-800">Phone exchange</p>
                <span className="text-xs tabular-nums text-[#0F7B43]">
                  Up to {formatINR(product.exchangeMaxValue)} off
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'none', label: 'No exchange' },
                    {
                      id: 'standard',
                      label: `4G (−${formatINR(Math.round((product.exchangeMaxValue * 0.45) / 100) * 100)})`,
                    },
                    {
                      id: 'flagship',
                      label: `5G (−${formatINR(product.exchangeMaxValue)})`,
                    },
                  ] as const
                ).map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setExchangeTier(tier.id)}
                    className={`h-9 cursor-pointer rounded-md border px-2 text-xs font-medium tabular-nums transition-colors whitespace-nowrap ${
                      exchangeTier === tier.id
                        ? 'border-[#FB641B] bg-[#FFF4EE] text-[#B93E06]'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Electronics & Mobiles Extended Care + No-Cost EMI Preview */}
          {(product.protectionPlan || showEmi) && (
            <div className="mt-5 space-y-4 border-t border-slate-200 pt-5">
              {product.protectionPlan && (
                <label className="flex cursor-pointer items-start justify-between gap-3 text-xs">
                  <span className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={includeProtection}
                      onChange={(e) => setIncludeProtection(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#FB641B]"
                    />
                    <span>
                      <span className="block font-medium text-slate-900">
                        Add {product.protectionPlan.label}
                      </span>
                      <span className="text-slate-500">
                        Covers accidental drops, spills, and pickup service
                      </span>
                    </span>
                  </span>
                  <span className="font-semibold tabular-nums text-slate-900 shrink-0">
                    +{formatINR(product.protectionPlan.price)}
                  </span>
                </label>
              )}

              {showEmi && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-600 tabular-nums">
                    No-cost EMI:{' '}
                    <span className="font-semibold text-slate-950">
                      {formatINR(Math.ceil(finalPrice / emiMonths))}/mo
                    </span>{' '}
                    for {emiMonths} months
                  </span>
                  <div className="flex items-center gap-1 rounded-md bg-slate-100 p-0.5">
                    {([3, 6, 9] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setEmiMonths(m)}
                        className={`h-6 cursor-pointer rounded px-2 text-[11px] font-medium tabular-nums transition-colors ${
                          emiMonths === m
                            ? 'bg-white text-slate-950 shadow-xs'
                            : 'text-slate-600 hover:text-slate-950'
                        }`}
                      >
                        {m}m
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Primary Actions */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={!canPurchase}
              onClick={handleAdd}
              className={`inline-flex h-12 items-center justify-center gap-2 rounded-md text-sm font-semibold text-white transition-colors duration-150 whitespace-nowrap ${
                !canPurchase
                  ? 'cursor-not-allowed bg-slate-300'
                  : addedFeedback
                    ? 'cursor-pointer bg-[#0F7B43]'
                    : 'cursor-pointer bg-[#FB641B] hover:bg-[#E0520B]'
              }`}
            >
              {addedFeedback ? (
                <>
                  <Check className="h-4 w-4" strokeWidth={2.2} />
                  <span>Added to cart</span>
                </>
              ) : (
                <span>{canPurchase ? 'Add to cart' : 'Out of stock'}</span>
              )}
            </button>
            <button
              type="button"
              disabled={!canPurchase}
              onClick={() => onBuyNow(product, colorIndex, sizeIndex, currentAddons)}
              className={`inline-flex h-12 items-center justify-center rounded-md text-sm font-semibold text-white transition-colors duration-150 whitespace-nowrap ${
                !canPurchase
                  ? 'cursor-not-allowed bg-slate-200 text-slate-400'
                  : 'cursor-pointer bg-slate-900 hover:bg-slate-800'
              }`}
            >
              Buy now
            </button>
          </div>

          {/* Delivery Estimator */}
          <div className="mt-6 border-t border-slate-200 pt-5">
            <p className="text-xs font-semibold text-slate-800">Delivery estimate</p>
            <form onSubmit={handlePinCheck} className="mt-2.5 flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value.replace(/\D/g, ''));
                  setPinError('');
                }}
                placeholder="Enter PIN code"
                aria-label="Delivery PIN code"
                className="h-10 min-w-0 flex-1 rounded-md border border-slate-300 px-3 text-sm tabular-nums text-slate-900 focus:border-[#FB641B] focus:outline-none"
              />
              <button
                type="submit"
                className="h-10 cursor-pointer rounded-md border border-slate-300 px-4 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
              >
                Check
              </button>
            </form>
            {pinError ? (
              <p className="mt-2 text-xs text-red-600">{pinError}</p>
            ) : (
              deliveryEstimate.valid && (
                <div className="mt-2.5 space-y-1 text-xs text-slate-600">
                  <p>
                    Deliver to{' '}
                    <span className="font-medium text-slate-900">
                      {deliveryEstimate.cityHint} {pincode}
                    </span>{' '}
                    by <span className="font-semibold text-slate-950">{deliveryEstimate.dateLabel}</span>
                  </p>
                  <p>
                    {product.codEligible
                      ? 'Cash on Delivery eligible'
                      : 'Prepaid only (UPI or Card)'}{' '}
                    · {product.returnWindowDays}-day replacement · {product.warranty}
                  </p>
                </div>
              )
            )}
          </div>

          {/* Available Offers */}
          {product.offers.length > 0 && (
            <div className="mt-5 border-t border-slate-200 pt-5">
              <p className="text-xs font-semibold text-slate-800">Available offers</p>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-600">
                {product.offers.map((offer) => (
                  <li key={offer.text} className="flex items-start justify-between gap-3">
                    <span>{offer.text}</span>
                    {offer.code && (
                      <button
                        type="button"
                        onClick={() => handleCopyCode(offer.code!)}
                        className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] font-medium text-[#FB641B] hover:underline shrink-0"
                      >
                        {copiedCode === offer.code ? (
                          <span>Copied</span>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>{offer.code}</span>
                          </>
                        )}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Seller Line */}
          <p className="mt-5 border-t border-slate-200 pt-4 text-xs text-slate-500 tabular-nums">
            Sold by <span className="font-medium text-slate-800">{product.seller}</span> ·{' '}
            {product.sellerRating.toFixed(1)} seller rating
          </p>
        </div>
      </section>

      {/* Fashion Complete-the-Look Pairing Row */}
      {fashionPairing.length > 0 && (
        <section className="mt-12 border-t border-slate-200 pt-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-lg font-bold tracking-tight text-slate-950">
              Pair it cleanly
            </h2>
            <span className="text-xs text-slate-500">Complementary pieces from Fashion</span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {fashionPairing.map((pair) => (
              <div
                key={pair.id}
                className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-3.5"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(pair.id)}
                    className="cursor-pointer shrink-0"
                  >
                    <ProductVisual
                      title={pair.title}
                      imageUrl={pair.imageUrl}
                      vectorKind={pair.vectorKind}
                      colorHex={pair.colors[0]?.hex}
                      accentHex={pair.colors[0]?.accentHex}
                      className="h-16 w-20 rounded-md"
                    />
                  </button>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      {pair.brand} · {pair.subcategory}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(pair.id)}
                      className="cursor-pointer truncate text-left text-sm font-semibold text-slate-950 hover:text-[#FB641B]"
                    >
                      {pair.title}
                    </button>
                    <p className="mt-0.5 text-xs font-bold tabular-nums text-slate-900">
                      {formatINR(pair.price)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onQuickAdd(pair)}
                  className="h-9 cursor-pointer rounded-md border border-slate-300 px-3.5 text-xs font-medium text-slate-900 hover:border-[#FB641B] hover:bg-[#FFF4EE] hover:text-[#FB641B] shrink-0 whitespace-nowrap"
                >
                  Add piece
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Highlights & Technical Specifications */}
      <section className="mt-14 grid grid-cols-1 gap-10 border-t border-slate-200 pt-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-950">
            Key highlights
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">
            {product.highlights.map((line) => (
              <li key={line} className="border-b border-slate-200/70 pb-3 last:border-b-0 last:pb-0">
                {line}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7">
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-950">
            Specifications
          </h2>
          <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white">
            <dl className="divide-y divide-slate-200/80 text-sm">
              {product.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="grid grid-cols-1 gap-1 px-5 py-3.5 sm:grid-cols-[200px_1fr] sm:gap-4"
                >
                  <dt className="text-slate-500">{spec.label}</dt>
                  <dd
                    className={`font-medium text-slate-900 ${
                      spec.mono ? 'font-mono text-xs sm:text-[13px] tabular-nums' : ''
                    }`}
                  >
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Ratings & Customer Reviews */}
      <section id="customer-reviews" className="mt-14 border-t border-slate-200 pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-slate-950">
              Ratings and reviews
            </h2>
            <p className="mt-1 text-sm text-slate-600 tabular-nums">
              {product.rating.toFixed(1)} out of 5 based on{' '}
              {product.reviewCount.toLocaleString('en-IN')} verified purchases
            </p>
          </div>
          <button
            type="button"
            onClick={() => setReviewFormOpen((prev) => !prev)}
            className="h-10 cursor-pointer rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            {reviewFormOpen ? 'Cancel' : 'Write a review'}
          </button>
        </div>

        {reviewFormOpen && (
          <form
            onSubmit={handleSubmitReview}
            className="mt-6 rounded-lg border border-slate-200 bg-white p-6"
          >
            <h3 className="font-display text-base font-semibold text-slate-950">
              Share your experience
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">Your name</label>
                <input
                  type="text"
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  placeholder="Full name"
                  className="mt-1.5 h-10 w-full rounded-md border border-slate-300 px-3 text-sm focus:border-[#FB641B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">City</label>
                <input
                  type="text"
                  value={reviewCity}
                  onChange={(e) => setReviewCity(e.target.value)}
                  placeholder="e.g. Bengaluru"
                  className="mt-1.5 h-10 w-full rounded-md border border-slate-300 px-3 text-sm focus:border-[#FB641B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Rating</label>
                <div className="mt-1.5 flex h-10 items-center gap-1">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setReviewRating(num)}
                      aria-label={`Rate ${num} out of 5`}
                      className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border text-xs font-medium ${
                        num <= reviewRating
                          ? 'border-amber-400 bg-amber-50 text-amber-600'
                          : 'border-slate-200 bg-white text-slate-400'
                      }`}
                    >
                      <Star
                        className="h-4 w-4"
                        fill={num <= reviewRating ? 'currentColor' : 'none'}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-xs font-medium text-slate-700">Headline</label>
              <input
                type="text"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Summarize what stood out"
                className="mt-1.5 h-10 w-full rounded-md border border-slate-300 px-3 text-sm focus:border-[#FB641B] focus:outline-none"
              />
            </div>
            <div className="mt-4">
              <label className="block text-xs font-medium text-slate-700">Review</label>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Comment on build quality, sizing, comfort, or battery life."
                className="mt-1.5 w-full rounded-md border border-slate-300 p-3 text-sm focus:border-[#FB641B] focus:outline-none"
              />
            </div>
            {reviewError && <p className="mt-2 text-xs text-red-600">{reviewError}</p>}
            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                className="h-10 cursor-pointer rounded-md bg-[#FB641B] px-5 text-sm font-medium text-white hover:bg-[#E0520B]"
              >
                Post review
              </button>
            </div>
          </form>
        )}

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="font-display text-4xl font-bold text-slate-950">
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-sm text-slate-500">/ 5</span>
              </div>
              <div className="mt-4 space-y-2">
                {ratingBreakdown.map((row) => (
                  <button
                    key={row.star}
                    type="button"
                    onClick={() => setStarFilter((prev) => (prev === row.star ? 0 : row.star))}
                    className={`flex w-full cursor-pointer items-center gap-3 rounded px-1.5 py-1 text-xs tabular-nums transition-colors ${
                      starFilter === row.star ? 'bg-[#FFF4EE] text-[#FB641B]' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span className="w-10 text-left font-medium">{row.star} star</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <svg className="h-full w-full" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
                        <rect x="0" y="0" width={row.percent} height="8" fill="#FB641B" />
                      </svg>
                    </div>
                    <span className="w-7 text-right text-slate-500">{row.count}</span>
                  </button>
                ))}
              </div>
              {starFilter > 0 && (
                <button
                  type="button"
                  onClick={() => setStarFilter(0)}
                  className="mt-3 cursor-pointer text-xs font-medium text-[#FB641B] hover:underline"
                >
                  Show all reviews
                </button>
              )}
            </div>
          </div>

          <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white lg:col-span-8">
            {filteredReviews.length > 0 ? (
              filteredReviews.map((review) => (
                <article key={review.id} className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                      <Star className="h-3.5 w-3.5 text-amber-500" fill="currentColor" strokeWidth={0} />
                      {review.rating}.0
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-slate-800">{review.author}</span>
                    <span aria-hidden="true">·</span>
                    <span>{review.city}</span>
                    <span aria-hidden="true">·</span>
                    <span>{review.date}</span>
                    {review.verified && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#0F7B43]">Verified buyer</span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-sm font-semibold text-slate-950">
                    {review.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{review.comment}</p>
                </article>
              ))
            ) : (
              <div className="p-8 text-center text-sm text-slate-500">
                No {starFilter}-star reviews yet.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      <section className="mt-14 border-t border-slate-200 pt-10">
        <h2 className="font-display text-xl font-bold tracking-tight text-slate-950">
          You may also consider
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {relatedProducts.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              isSaved={savedIds.includes(item.id)}
              onSelect={onSelectProduct}
              onQuickAdd={onQuickAdd}
              onToggleSave={onToggleSave}
            />
          ))}
        </div>
      </section>

      {/* Compact Mobile Sticky Purchase Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-2.5 lg:hidden">
        <div className="tabular-nums">
          <p className="text-base font-bold text-slate-950">{formatINR(finalPrice)}</p>
          <p className="text-[11px] text-[#0F7B43]">
            {discount > 0 ? `${discount}% off · Inclusive of taxes` : 'Inclusive of taxes'}
          </p>
        </div>
        <button
          type="button"
          disabled={!canPurchase}
          onClick={handleAdd}
          className="h-10 cursor-pointer rounded-md bg-[#FB641B] px-5 text-sm font-semibold text-white hover:bg-[#E0520B] disabled:cursor-not-allowed disabled:bg-slate-300 whitespace-nowrap"
        >
          {addedFeedback ? 'Added' : canPurchase ? 'Add to cart' : 'Unavailable'}
        </button>
      </div>

      {/* Size Guide Modal */}
      {sizeGuideOpen && product.hasSizeGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Size guide"
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-slate-950">
                {product.hasSizeGuide === 'clothing' ? 'Apparel size guide' : 'Footwear size guide'}
              </h3>
              <button
                type="button"
                aria-label="Close size guide"
                onClick={() => setSizeGuideOpen(false)}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              All measurements represent standard garment/foot dimensions. Free 10-day size exchanges apply.
            </p>
            <table className="mt-4 w-full border-collapse text-left text-xs tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  {product.hasSizeGuide === 'clothing' ? (
                    <>
                      <th className="py-2 font-medium">Size</th>
                      <th className="py-2 font-medium">Chest (in)</th>
                      <th className="py-2 font-medium">Shoulder (in)</th>
                      <th className="py-2 font-medium">Length (in)</th>
                    </>
                  ) : (
                    <>
                      <th className="py-2 font-medium">UK / IN</th>
                      <th className="py-2 font-medium">US</th>
                      <th className="py-2 font-medium">EU</th>
                      <th className="py-2 font-medium">Foot (cm)</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {(product.hasSizeGuide === 'clothing'
                  ? [
                      ['S', '38–39', '17.2', '27.5'],
                      ['M', '40–41', '18.0', '28.5'],
                      ['L', '42–43', '18.8', '29.2'],
                      ['XL', '44–45', '19.6', '30.0'],
                      ['XXL', '46–47', '20.3', '30.8'],
                    ]
                  : [
                      ['UK 6', '7', '40', '24.6'],
                      ['UK 7', '8', '41', '25.4'],
                      ['UK 8', '9', '42', '26.2'],
                      ['UK 9', '10', '43', '27.1'],
                      ['UK 10', '11', '44', '27.9'],
                      ['UK 11', '12', '45', '28.8'],
                    ]
                ).map((row) => (
                  <tr key={row[0]}>
                    <td className="py-2.5 font-semibold">{row[0]}</td>
                    <td className="py-2.5">{row[1]}</td>
                    <td className="py-2.5">{row[2]}</td>
                    <td className="py-2.5">{row[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
