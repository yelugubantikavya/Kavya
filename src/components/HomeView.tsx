import { ComponentType, useMemo, useState } from 'react';
import {
  Armchair,
  ArrowRight,
  Blocks,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Laptop,
  Plus,
  Shirt,
  Smartphone,
  Sparkles,
  Star,
  Wind,
} from 'lucide-react';
import { DEPARTMENT_META, DEPARTMENT_ORDER, HERO_IMAGE_URL } from '../data/catalog';
import { Department, Product } from '../types/store';
import { formatINR, getDiscountPercent } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface HomeViewProps {
  products: Product[];
  savedIds: string[];
  onBrowseCatalog: (department?: Department | 'all') => void;
  onSelectProduct: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
  onToggleSave: (productId: string) => void;
}

const DEPARTMENT_ICONS: Record<Department, ComponentType<{ className?: string; strokeWidth?: number }>> = {
  fashion: Shirt,
  mobiles: Smartphone,
  electronics: Laptop,
  beauty: Sparkles,
  toys: Blocks,
  appliances: Wind,
  furniture: Armchair,
  books: BookOpen,
};

const COLLECTION_FEATURE_POINTS: Record<Department, string[]> = {
  fashion: ['Size & occasion filters', 'Free 10-day size exchange', 'Outfit pairing'],
  mobiles: ['Instant phone exchange', '0% EMI on 3–9 months', 'Storage variant pricing'],
  electronics: ['Extended care plans', 'GST business invoice', 'Side-by-side compare'],
  beauty: ['Skin-type matching', 'Active ingredient specs', 'Sealed batch dates'],
  toys: ['Age-group filtering', 'Non-toxic safety tested', 'STEM skill focus'],
  appliances: ['Room coverage & wattage', 'Energy rating specs', 'Multi-year warranty'],
  furniture: ['Exact room dimensions', 'Tool-free assembly', 'Scheduled delivery'],
  books: ['Hardcover & paperback', 'Subject & ISBN specs', 'Gift-wrap eligible'],
};

interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  primaryLabel: string;
  primaryTarget: Department | 'all';
  secondaryLabel: string;
  secondaryTarget: Department;
  footnote: string;
  imageUrl: string;
  imageAlt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'all-collections',
    eyebrow: '8 Dedicated Collections · Direct Seller Warranty',
    title: 'Every collection, built to shop clearly',
    subtitle:
      'Browse dedicated sections for Fashion, Mobiles, Electronics, Beauty, Toys, Appliances, Furniture, and Books—each with its own tools and verified offers.',
    primaryLabel: 'Shop all collections',
    primaryTarget: 'all',
    secondaryLabel: 'Mobiles exchange',
    secondaryTarget: 'mobiles',
    footnote: 'Free delivery over ₹999 · 10-day returns · Code KART500 saves ₹500',
    imageUrl: HERO_IMAGE_URL,
    imageAlt:
      'Matte wireless headphones, brushed titanium smartphone, folded indigo denim jacket, and white leather sneaker arranged on stone plinths',
  },
  {
    id: 'mobiles-tech',
    eyebrow: 'Mobiles & Electronics · 0% EMI & Trade-In',
    title: 'Upgrade 5G flagships with instant trade-in value',
    subtitle:
      'Save up to ₹18,500 on your old device, compare specs side by side, and add accidental protection at checkout.',
    primaryLabel: 'Shop Mobiles',
    primaryTarget: 'mobiles',
    secondaryLabel: 'Explore Electronics',
    secondaryTarget: 'electronics',
    footnote: 'Verified 5G handsets · GST tax invoice · 3, 6 & 9 month no-cost EMI',
    imageUrl: '/src/assets/images/product_flagship_smartphone_1796894837628.jpg',
    imageAlt: 'Titanium 5G smartphone photographed on clean studio surface',
  },
  {
    id: 'fashion-home',
    eyebrow: 'Fashion, Beauty & Modern Living',
    title: 'Everyday wardrobe staples and clean-room essentials',
    subtitle:
      'Filter Fashion by size and occasion, match Beauty formulas by skin type, and furnish your workspace with solid oak.',
    primaryLabel: 'Shop Fashion',
    primaryTarget: 'fashion',
    secondaryLabel: 'Browse Furniture',
    secondaryTarget: 'furniture',
    footnote: 'Free 10-day size exchange · Sealed dermatologist-tested skincare',
    imageUrl: '/src/assets/images/product_overshirt_jacket_1796894838485.jpg',
    imageAlt: 'Combed organic cotton twill overshirt tailored for everyday layering',
  },
];

const ASSURANCE_ITEMS = [
  {
    index: '01.',
    title: 'Separated collection hubs',
    detail:
      'Dedicated filtering for sizing, skin type, age group, energy specs, room size, and ISBNs.',
  },
  {
    index: '02.',
    title: 'Trade-in & 0% EMI',
    detail:
      'Instant smartphone exchange valuation and transparent monthly installments on electronics.',
  },
  {
    index: '03.',
    title: 'Verified seller catalog',
    detail:
      'Official manufacturer coverage, sealed batch beauty dates, and automatic GST invoices.',
  },
  {
    index: '04.',
    title: 'Ten-day doorstep returns',
    detail:
      'Free metro dispatch over ₹999 with easy exchanges across fashion, footwear, and books.',
  },
];

export function HomeView({
  products,
  onBrowseCatalog,
  onSelectProduct,
  onQuickAdd,
}: HomeViewProps) {
  const [slideIndex, setSlideIndex] = useState(0);

  const activeSlide = HERO_SLIDES[slideIndex] ?? HERO_SLIDES[0];

  const topDeals = useMemo(() => {
    const dealDepartments: Department[] = ['mobiles', 'electronics', 'fashion', 'beauty'];
    return dealDepartments
      .map((dep) => {
        const items = products.filter((p) => p.department === dep && p.inStock);
        return items.sort(
          (a, b) => getDiscountPercent(b.price, b.mrp) - getDiscountPercent(a.price, a.mrp)
        )[0];
      })
      .filter((item): item is Product => Boolean(item));
  }, [products]);

  const separatedCollections = useMemo(() => {
    return DEPARTMENT_ORDER.map((dep) => {
      const items = products.filter((p) => p.department === dep);
      const minPrice = items.reduce((min, item) => Math.min(min, item.price), Infinity);
      return {
        department: dep,
        ...DEPARTMENT_META[dep],
        features: COLLECTION_FEATURE_POINTS[dep],
        count: items.length,
        minPrice: Number.isFinite(minPrice) ? minPrice : 0,
        items: items.slice(0, 3),
      };
    });
  }, [products]);

  const handlePrevSlide = () => {
    setSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNextSlide = () => {
    setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <div className="mx-auto max-w-[1280px] space-y-8 px-4 py-5 sm:px-6 lg:space-y-10 lg:px-8 lg:py-6">
      {/* Section 1: Flipkart-Style 8-Collection Category Strip + Orange Hero Carousel */}
      <section className="space-y-4">
        <nav
          aria-label="Shop by collection quick links"
          className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-orange-200/80 bg-orange-100/70 sm:grid-cols-4 lg:grid-cols-8"
        >
          {separatedCollections.map((col) => {
            const Icon = DEPARTMENT_ICONS[col.department];
            return (
              <button
                key={col.department}
                type="button"
                onClick={() => onBrowseCatalog(col.department)}
                className="group flex cursor-pointer flex-col items-center justify-center gap-2 bg-white px-3 py-3.5 text-center transition-colors duration-150 hover:bg-[#FFF4EE]"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#FFF4EE] text-[#FB641B] transition-colors group-hover:bg-[#FB641B] group-hover:text-white">
                  <Icon className="h-5 w-5" strokeWidth={1.85} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-950 group-hover:text-[#C84307]">
                    {col.shortLabel}
                  </p>
                  <p className="truncate text-[11px] tabular-nums text-slate-500">
                    From {formatINR(col.minPrice)}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Flipkart Orange Hero Carousel */}
        <div className="relative overflow-hidden rounded-xl border border-orange-200/80 bg-white shadow-xs">
          <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
            <div className="flex flex-col justify-center bg-gradient-to-br from-[#FB641B] via-[#F25A12] to-[#D94E0F] p-7 text-white sm:p-10 lg:col-span-6 lg:p-12">
              <p className="text-xs font-medium tracking-[0.01em] text-orange-100">
                {activeSlide.eyebrow}
              </p>
              <h1 className="mt-3 max-w-lg font-display text-[clamp(1.9rem,3.3vw,2.85rem)] font-bold leading-[1.1] tracking-tight text-white [text-wrap:balance]">
                {activeSlide.title}
              </h1>
              <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-orange-50/95">
                {activeSlide.subtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onBrowseCatalog(activeSlide.primaryTarget)}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md bg-white px-6 text-sm font-semibold text-[#C84307] transition-colors duration-150 hover:bg-orange-50 whitespace-nowrap"
                >
                  <span>{activeSlide.primaryLabel}</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  onClick={() => onBrowseCatalog(activeSlide.secondaryTarget)}
                  className="inline-flex h-11 cursor-pointer items-center px-2 text-sm font-medium text-white underline-offset-4 transition-opacity hover:underline whitespace-nowrap"
                >
                  {activeSlide.secondaryLabel}
                </button>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-5">
                <p className="text-xs text-orange-100">{activeSlide.footnote}</p>
                <div className="flex items-center gap-1.5" aria-label="Hero slides">
                  {HERO_SLIDES.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      aria-label={`Show slide ${idx + 1}: ${slide.title}`}
                      aria-current={idx === slideIndex}
                      onClick={() => setSlideIndex(idx)}
                      className={`h-1.5 cursor-pointer rounded-full transition-all ${
                        idx === slideIndex ? 'w-7 bg-white' : 'w-2.5 bg-white/45 hover:bg-white/75'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="relative aspect-[16/10] bg-[#EBEEF3] lg:col-span-6 lg:aspect-auto">
              <img
                src={activeSlide.imageUrl}
                alt={activeSlide.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center lg:absolute lg:inset-0"
              />
            </div>
          </div>

          <button
            type="button"
            aria-label="Previous slide"
            onClick={handlePrevSlide}
            className="absolute left-3 top-1/2 hidden h-10 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md bg-white/90 text-slate-800 shadow-sm transition-colors hover:bg-white sm:inline-flex"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={handleNextSlide}
            className="absolute right-3 top-1/2 hidden h-10 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md bg-white/90 text-slate-800 shadow-sm transition-colors hover:bg-white sm:inline-flex"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Section 2: Flipkart-Style Top Value Deals Shelf */}
      <section
        aria-labelledby="best-deals-heading"
        className="overflow-hidden rounded-xl border border-orange-200/75 bg-white"
      >
        <div className="flex items-center justify-between gap-4 border-b border-orange-100 bg-[#FFF7F3] px-5 py-4 sm:px-6">
          <div>
            <h2
              id="best-deals-heading"
              className="font-display text-lg font-bold tracking-tight text-slate-950 sm:text-xl"
            >
              Top deals across collections
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Handpicked savings across Mobiles, Electronics, Fashion, and Beauty.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onBrowseCatalog('all')}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md bg-[#FB641B] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#E0520B] whitespace-nowrap shrink-0"
          >
            <span>View all</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {topDeals.map((deal) => {
            const discount = getDiscountPercent(deal.price, deal.mrp);
            return (
              <button
                key={deal.id}
                type="button"
                onClick={() => onSelectProduct(deal.id)}
                className="group flex cursor-pointer flex-col p-5 text-left transition-colors hover:bg-[#FFF9F6]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#EBEEF3]">
                  <ProductVisual
                    title={deal.title}
                    imageUrl={deal.imageUrl}
                    vectorKind={deal.vectorKind}
                    colorHex={deal.colors[0]?.hex}
                    accentHex={deal.colors[0]?.accentHex}
                    className="h-full w-full"
                    imgClassName="group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-3 text-[11px] font-medium text-[#C84307]">
                  {DEPARTMENT_META[deal.department].shortLabel} · {deal.brand}
                </p>
                <h3 className="mt-0.5 truncate text-sm font-semibold text-slate-950 group-hover:text-[#FB641B]">
                  {deal.title}
                </h3>
                <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
                  <span className="text-base font-bold text-slate-950">
                    {formatINR(deal.price)}
                  </span>
                  {discount > 0 && (
                    <span className="text-xs font-semibold text-[#0F7B43]">{discount}% off</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 3: All 8 Separated Collection Home Shelves */}
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-[26px]">
              Separated collections
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Each department features its own curated items, shopping tools, and dedicated collection page.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {separatedCollections.map((col) => (
              <a
                key={col.department}
                href={`#shelf-${col.department}`}
                className="rounded-md border border-orange-200/80 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#FB641B] hover:bg-[#FFF4EE] hover:text-[#C84307] whitespace-nowrap"
              >
                {col.shortLabel}
              </a>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          {separatedCollections.map((collection) => {
            const Icon = DEPARTMENT_ICONS[collection.department];
            return (
              <section
                key={collection.department}
                id={`shelf-${collection.department}`}
                aria-labelledby={`heading-${collection.department}`}
                className="scroll-mt-20 overflow-hidden rounded-xl border border-orange-200/75 bg-white"
              >
                {/* Collection Header Bar with Separated Features */}
                <div className="flex flex-col justify-between gap-4 border-b border-orange-100 bg-[#FFF7F3] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FB641B] text-white">
                      <Icon className="h-5 w-5" strokeWidth={1.9} />
                    </span>
                    <div className="min-w-0">
                      <h3
                        id={`heading-${collection.department}`}
                        className="font-display text-lg font-bold tracking-tight text-slate-950"
                      >
                        {collection.label}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {collection.features.join(' · ')}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onBrowseCatalog(collection.department)}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 self-start rounded-md bg-[#FB641B] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#E0520B] sm:self-auto whitespace-nowrap shrink-0"
                  >
                    <span>Explore {collection.shortLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* 3-Column Collection Shelf Grid */}
                <div className="grid grid-cols-1 divide-y divide-slate-100 md:grid-cols-3 md:divide-x md:divide-y-0">
                  {collection.items.map((product) => {
                    const discount = getDiscountPercent(product.price, product.mrp);
                    return (
                      <div
                        key={product.id}
                        className="group flex flex-col p-5 transition-colors hover:bg-[#FFF9F6]"
                      >
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product.id)}
                          className="block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-lg bg-[#EBEEF3]"
                        >
                          <ProductVisual
                            title={product.title}
                            imageUrl={product.imageUrl}
                            vectorKind={product.vectorKind}
                            colorHex={product.colors[0]?.hex}
                            accentHex={product.colors[0]?.accentHex}
                            className="h-full w-full"
                            imgClassName="group-hover:scale-[1.03]"
                          />
                        </button>

                        <div className="mt-3.5 flex items-center justify-between gap-2 text-xs text-slate-500">
                          <span className="truncate font-medium text-slate-600">
                            {product.brand}
                            {product.collectionMeta ? ` · ${product.collectionMeta}` : ''}
                          </span>
                          <span className="inline-flex items-center gap-1 font-medium tabular-nums text-slate-700 shrink-0">
                            <Star
                              className="h-3.5 w-3.5 text-amber-500"
                              fill="currentColor"
                              strokeWidth={0}
                            />
                            {product.rating.toFixed(1)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectProduct(product.id)}
                          className="mt-1 cursor-pointer truncate text-left font-display text-[15px] font-semibold text-slate-950 transition-colors hover:text-[#FB641B]"
                        >
                          {product.title}
                        </button>

                        <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                          {product.shortDescription}
                        </p>

                        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                          <div className="flex items-baseline gap-2 tabular-nums">
                            <span className="text-base font-bold text-slate-950">
                              {formatINR(product.price)}
                            </span>
                            {discount > 0 && (
                              <span className="text-xs font-semibold text-[#0F7B43]">
                                {discount}% off
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            disabled={!product.inStock}
                            onClick={() => onQuickAdd(product)}
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-orange-200 bg-[#FFF4EE] px-2.5 text-xs font-semibold text-[#C84307] transition-colors hover:border-[#FB641B] hover:bg-[#FB641B] hover:text-white disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 whitespace-nowrap shrink-0"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>{product.inStock ? 'Add' : 'Sold out'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      {/* Section 4: Quiet unboxed guarantee strip separated by hairline divider */}
      <section aria-label="Shopping guarantees" className="pb-4">
        <div className="grid grid-cols-1 gap-8 border-t border-slate-200 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {ASSURANCE_ITEMS.map((item) => (
            <div key={item.index}>
              <h3 className="font-display text-sm font-semibold text-slate-950">
                <span className="mr-1.5 font-mono text-xs font-medium text-[#FB641B]">
                  {item.index}
                </span>
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
