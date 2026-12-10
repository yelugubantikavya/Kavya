import { useMemo, useState } from 'react';
import { ChevronRight, SlidersHorizontal, X } from 'lucide-react';
import { DEPARTMENT_META, DEPARTMENT_ORDER, MAX_CATALOG_PRICE } from '../data/catalog';
import { Department, FilterState, Product, SortOption } from '../types/store';
import { formatINR, getDiscountPercent } from '../utils/format';
import { ProductCard } from './ProductCard';

interface CatalogViewProps {
  products: Product[];
  filters: FilterState;
  savedIds: string[];
  compareIds: string[];
  onChangeFilters: (next: FilterState) => void;
  onResetFilters: () => void;
  onGoHome: () => void;
  onSelectProduct: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
  onToggleSave: (productId: string) => void;
  onToggleCompare: (productId: string) => void;
}

const PRICE_PRESETS = [
  { label: 'Under ₹1,500', max: 1500 },
  { label: 'Under ₹5,000', max: 5000 },
  { label: 'Under ₹25,000', max: 25000 },
  { label: 'Any price', max: MAX_CATALOG_PRICE },
];

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating_desc', label: 'Customer rating' },
  { value: 'discount_desc', label: 'Biggest discount' },
];

export function CatalogView({
  products,
  filters,
  savedIds,
  compareIds,
  onChangeFilters,
  onResetFilters,
  onGoHome,
  onSelectProduct,
  onQuickAdd,
  onToggleSave,
  onToggleCompare,
}: CatalogViewProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const departmentScoped = useMemo(() => {
    if (filters.department === 'all') return products;
    return products.filter((p) => p.department === filters.department);
  }, [filters.department, products]);

  const availableSubcategories = useMemo(() => {
    const counts = new Map<string, number>();
    departmentScoped.forEach((p) => {
      counts.set(p.subcategory, (counts.get(p.subcategory) ?? 0) + 1);
    });
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [departmentScoped]);

  const availableBrands = useMemo(() => {
    const counts = new Map<string, number>();
    departmentScoped.forEach((p) => {
      counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1);
    });
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [departmentScoped]);

  const availableCollectionAttrs = useMemo(() => {
    if (filters.department === 'all') return [] as [string, number][];
    const counts = new Map<string, number>();
    departmentScoped.forEach((p) => {
      if (p.collectionMeta) {
        counts.set(p.collectionMeta, (counts.get(p.collectionMeta) ?? 0) + 1);
      }
    });
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [departmentScoped, filters.department]);

  const availableSizes = useMemo(() => {
    if (filters.department !== 'fashion') return [] as string[];
    const set = new Set<string>();
    departmentScoped.forEach((p) => {
      p.sizes.forEach((s) => {
        if (s.inStock) set.add(s.label);
      });
    });
    return Array.from(set);
  }, [departmentScoped, filters.department]);

  const filteredProducts = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const list = products.filter((product) => {
      if (filters.department !== 'all' && product.department !== filters.department) return false;
      if (filters.subcategories.length > 0 && !filters.subcategories.includes(product.subcategory)) {
        return false;
      }
      if (filters.brands.length > 0 && !filters.brands.includes(product.brand)) return false;
      if (
        filters.collectionAttrs.length > 0 &&
        (!product.collectionMeta || !filters.collectionAttrs.includes(product.collectionMeta))
      ) {
        return false;
      }
      if (
        filters.occasions.length > 0 &&
        (!product.occasion || !filters.occasions.includes(product.occasion))
      ) {
        return false;
      }
      if (filters.sizes.length > 0) {
        const hasMatchingSize = product.sizes.some(
          (s) => s.inStock && filters.sizes.includes(s.label)
        );
        if (!hasMatchingSize) return false;
      }
      if (product.price > filters.maxPrice) return false;
      if (product.rating < filters.minRating) return false;
      if (filters.inStockOnly && !product.inStock) return false;
      if (filters.codOnly && !product.codEligible) return false;
      if (q) {
        const haystack =
          `${product.title} ${product.brand} ${product.subcategory} ${product.department} ${product.collectionMeta ?? ''} ${product.shortDescription}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (filters.sort) {
      case 'price_asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating_desc':
        sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case 'discount_desc':
        sorted.sort(
          (a, b) => getDiscountPercent(b.price, b.mrp) - getDiscountPercent(a.price, a.mrp)
        );
        break;
      default:
        sorted.sort((a, b) => Number(b.featured) - Number(a.featured) || b.reviewCount - a.reviewCount);
    }
    return sorted;
  }, [filters, products]);

  const toggleInArray = (arr: string[], value: string) =>
    arr.includes(value) ? arr.filter((item) => item !== value) : [...arr, value];

  const activeFilterCount =
    (filters.department !== 'all' ? 1 : 0) +
    filters.subcategories.length +
    filters.brands.length +
    filters.sizes.length +
    filters.occasions.length +
    filters.collectionAttrs.length +
    (filters.maxPrice < MAX_CATALOG_PRICE ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0) +
    (filters.codOnly ? 1 : 0) +
    (filters.query.trim() ? 1 : 0);

  const headingTitle = filters.query.trim()
    ? `Results for "${filters.query.trim()}"`
    : filters.department === 'all'
      ? 'All collections'
      : DEPARTMENT_META[filters.department].label;

  const attrHeading =
    filters.department !== 'all' && DEPARTMENT_META[filters.department].attrLabel
      ? DEPARTMENT_META[filters.department].attrLabel
      : 'Collection attribute';

  const filterPanelContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-semibold text-slate-950">Filters</h2>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onResetFilters}
            className="cursor-pointer text-xs font-medium text-[#FB641B] hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Collection */}
      <div className="border-t border-slate-200 pt-5">
        <h3 className="text-xs font-semibold text-slate-800">Collection</h3>
        <div className="mt-2.5 flex flex-col gap-1">
          {(['all', ...DEPARTMENT_ORDER] as const).map((dep) => {
            const active = filters.department === dep;
            const count =
              dep === 'all'
                ? products.length
                : products.filter((p) => p.department === dep).length;
            const label = dep === 'all' ? 'All collections' : DEPARTMENT_META[dep as Department].shortLabel;
            return (
              <button
                key={dep}
                type="button"
                onClick={() =>
                  onChangeFilters({
                    ...filters,
                    department: dep,
                    subcategories: [],
                    brands: [],
                    sizes: [],
                    occasions: [],
                    collectionAttrs: [],
                  })
                }
                className={`flex h-9 cursor-pointer items-center justify-between rounded-md px-2.5 text-left text-sm transition-colors ${
                  active
                    ? 'bg-[#FFF4EE] font-medium text-[#FB641B]'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="truncate">{label}</span>
                <span className="text-xs tabular-nums text-slate-500">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category */}
      <div className="border-t border-slate-200 pt-5">
        <h3 className="text-xs font-semibold text-slate-800">Category</h3>
        <div className="mt-2.5 space-y-2">
          {availableSubcategories.map(([sub, count]) => (
            <label
              key={sub}
              className="flex cursor-pointer items-center justify-between gap-2 text-sm text-slate-700 hover:text-slate-950"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <input
                  type="checkbox"
                  checked={filters.subcategories.includes(sub)}
                  onChange={() =>
                    onChangeFilters({
                      ...filters,
                      subcategories: toggleInArray(filters.subcategories, sub),
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 accent-[#FB641B]"
                />
                <span className="truncate">{sub}</span>
              </span>
              <span className="text-xs tabular-nums text-slate-400">{count}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Collection-Specific Facet (Skin Type / Age Group / Occasion / Spec) */}
      {availableCollectionAttrs.length > 0 && (
        <div className="border-t border-slate-200 pt-5">
          <h3 className="text-xs font-semibold text-slate-800">{attrHeading}</h3>
          <div className="mt-2.5 space-y-2">
            {availableCollectionAttrs.map(([attr, count]) => (
              <label
                key={attr}
                className="flex cursor-pointer items-center justify-between gap-2 text-sm text-slate-700 hover:text-slate-950"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={filters.collectionAttrs.includes(attr)}
                    onChange={() =>
                      onChangeFilters({
                        ...filters,
                        collectionAttrs: toggleInArray(filters.collectionAttrs, attr),
                      })
                    }
                    className="h-4 w-4 rounded border-slate-300 accent-[#FB641B]"
                  />
                  <span className="truncate">{attr}</span>
                </span>
                <span className="text-xs tabular-nums text-slate-400">{count}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Fashion Size Selector */}
      {availableSizes.length > 0 && (
        <div className="border-t border-slate-200 pt-5">
          <h3 className="text-xs font-semibold text-slate-800">Size</h3>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {availableSizes.map((sz) => {
              const active = filters.sizes.includes(sz);
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() =>
                    onChangeFilters({
                      ...filters,
                      sizes: toggleInArray(filters.sizes, sz),
                    })
                  }
                  className={`h-8 min-w-[40px] cursor-pointer rounded-md border px-2 text-xs font-medium tabular-nums transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#FB641B] bg-[#FFF4EE] text-[#FB641B]'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Price Ceiling */}
      <div className="border-t border-slate-200 pt-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-slate-800">Max price</h3>
          <span className="text-xs font-medium tabular-nums text-slate-900">
            {filters.maxPrice >= MAX_CATALOG_PRICE ? 'No limit' : formatINR(filters.maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={500}
          max={MAX_CATALOG_PRICE}
          step={500}
          value={filters.maxPrice}
          aria-label="Maximum price"
          onChange={(e) =>
            onChangeFilters({ ...filters, maxPrice: Number(e.target.value) })
          }
          className="mt-3 w-full cursor-pointer accent-[#FB641B]"
        />
        <div className="mt-3 grid grid-cols-2 gap-1.5">
          {PRICE_PRESETS.map((preset) => {
            const active = filters.maxPrice === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onChangeFilters({ ...filters, maxPrice: preset.max })}
                className={`h-8 cursor-pointer rounded-md border px-2 text-xs font-medium tabular-nums transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#FB641B] bg-[#FFF4EE] text-[#FB641B]'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Brand */}
      <div className="border-t border-slate-200 pt-5">
        <h3 className="text-xs font-semibold text-slate-800">Brand</h3>
        <div className="mt-2.5 space-y-2">
          {availableBrands.map(([brand, count]) => (
            <label
              key={brand}
              className="flex cursor-pointer items-center justify-between gap-2 text-sm text-slate-700 hover:text-slate-950"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <input
                  type="checkbox"
                  checked={filters.brands.includes(brand)}
                  onChange={() =>
                    onChangeFilters({
                      ...filters,
                      brands: toggleInArray(filters.brands, brand),
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 accent-[#FB641B]"
                />
                <span className="truncate">{brand}</span>
              </span>
              <span className="text-xs tabular-nums text-slate-400">{count}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Customer Rating */}
      <div className="border-t border-slate-200 pt-5">
        <h3 className="text-xs font-semibold text-slate-800">Customer rating</h3>
        <div className="mt-2.5 flex flex-col gap-1">
          {[
            { value: 0, label: 'All ratings' },
            { value: 4.5, label: '4.5 stars and above' },
            { value: 4.7, label: '4.7 stars and above' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChangeFilters({ ...filters, minRating: opt.value })}
              className={`flex h-9 cursor-pointer items-center rounded-md px-2.5 text-left text-sm transition-colors ${
                filters.minRating === opt.value
                  ? 'bg-[#FFF4EE] font-medium text-[#FB641B]'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Availability & Payment */}
      <div className="border-t border-slate-200 pt-5 space-y-2.5">
        <h3 className="text-xs font-semibold text-slate-800">Availability</h3>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) => onChangeFilters({ ...filters, inStockOnly: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 accent-[#FB641B]"
          />
          <span>Exclude out of stock</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={filters.codOnly}
            onChange={(e) => onChangeFilters({ ...filters, codOnly: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 accent-[#FB641B]"
          />
          <span>Pay on delivery eligible</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500">
        <button
          type="button"
          onClick={onGoHome}
          className="cursor-pointer hover:text-slate-900"
        >
          Home
        </button>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <span className="truncate font-medium text-slate-800">{headingTitle}</span>
      </nav>

      {/* Catalog Header Bar */}
      {filters.department !== 'all' && !filters.query.trim() ? (
        <div className="mt-3 flex flex-col justify-between gap-5 rounded-xl bg-gradient-to-r from-[#FB641B] to-[#D94E0F] p-6 text-white sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-orange-100">
              {DEPARTMENT_META[filters.department].tagline}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {headingTitle}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-orange-50/95">
              {DEPARTMENT_META[filters.department].description}
            </p>
            <p className="mt-3 text-xs font-medium text-orange-100 tabular-nums">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'} ·{' '}
              {DEPARTMENT_META[filters.department].featureHighlight}
              {compareIds.length > 0 ? ` · ${compareIds.length}/3 selected to compare` : ''}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md bg-white px-3.5 text-sm font-medium text-[#C84307] hover:bg-orange-50 lg:hidden whitespace-nowrap"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span className="tabular-nums">
                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </span>
            </button>

            <label className="flex items-center gap-2 text-sm text-orange-50">
              <span className="hidden sm:inline whitespace-nowrap">Sort by</span>
              <select
                value={filters.sort}
                onChange={(e) =>
                  onChangeFilters({ ...filters, sort: e.target.value as SortOption })
                }
                className="h-10 cursor-pointer rounded-md bg-white px-3 text-sm font-medium text-slate-900 focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              {headingTitle}
            </h1>
            <p className="mt-1 text-sm text-slate-500 tabular-nums">
              Showing {filteredProducts.length} of {products.length}{' '}
              {filteredProducts.length === 1 ? 'item' : 'items'}
              {compareIds.length > 0 ? ` · ${compareIds.length}/3 selected to compare` : ''}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-800 hover:bg-slate-50 lg:hidden whitespace-nowrap"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span className="tabular-nums">
                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </span>
            </button>

            <label className="flex items-center gap-2 text-sm text-slate-600">
              <span className="hidden sm:inline whitespace-nowrap">Sort by</span>
              <select
                value={filters.sort}
                onChange={(e) =>
                  onChangeFilters({ ...filters, sort: e.target.value as SortOption })
                }
                className="h-10 cursor-pointer rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 focus:border-[#FB641B] focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}

      {/* 8-Collection Quick Switcher Bar */}
      <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() =>
            onChangeFilters({
              ...filters,
              department: 'all',
              subcategories: [],
              brands: [],
              sizes: [],
              occasions: [],
              collectionAttrs: [],
            })
          }
          className={`h-8 cursor-pointer rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            filters.department === 'all'
              ? 'bg-[#FB641B] text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-400'
          }`}
        >
          All collections
        </button>
        {DEPARTMENT_ORDER.map((dep) => {
          const active = filters.department === dep;
          return (
            <button
              key={dep}
              type="button"
              onClick={() =>
                onChangeFilters({
                  ...filters,
                  department: dep,
                  subcategories: [],
                  brands: [],
                  sizes: [],
                  occasions: [],
                  collectionAttrs: [],
                })
              }
              className={`h-8 cursor-pointer rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#FB641B] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-400'
              }`}
            >
              {DEPARTMENT_META[dep].shortLabel}
            </button>
          );
        })}
      </div>

      {/* Main Split: Sticky Facet Rail + Product Grid */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[248px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-[84px] rounded-lg border border-slate-200 bg-white p-5">
            {filterPanelContent}
          </div>
        </aside>

        <div className="min-w-0">
          {/* Removable Active Filter Controls */}
          {activeFilterCount > 0 && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {filters.query.trim() && (
                <button
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, query: '' })}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:border-slate-400"
                >
                  <span>Search: {filters.query.trim()}</span>
                  <X className="h-3.5 w-3.5 text-slate-400" />
                </button>
              )}
              {filters.department !== 'all' && (
                <button
                  type="button"
                  onClick={() =>
                    onChangeFilters({
                      ...filters,
                      department: 'all',
                      subcategories: [],
                      brands: [],
                      sizes: [],
                      occasions: [],
                      collectionAttrs: [],
                    })
                  }
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:border-slate-400"
                >
                  <span>{DEPARTMENT_META[filters.department].label}</span>
                  <X className="h-3.5 w-3.5 text-slate-400" />
                </button>
              )}
              {filters.subcategories.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() =>
                    onChangeFilters({
                      ...filters,
                      subcategories: toggleInArray(filters.subcategories, sub),
                    })
                  }
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:border-slate-400"
                >
                  <span>{sub}</span>
                  <X className="h-3.5 w-3.5 text-slate-400" />
                </button>
              ))}
              {filters.collectionAttrs.map((attr) => (
                <button
                  key={attr}
                  type="button"
                  onClick={() =>
                    onChangeFilters({
                      ...filters,
                      collectionAttrs: toggleInArray(filters.collectionAttrs, attr),
                    })
                  }
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:border-slate-400"
                >
                  <span>{attr}</span>
                  <X className="h-3.5 w-3.5 text-slate-400" />
                </button>
              ))}
              {filters.sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() =>
                    onChangeFilters({
                      ...filters,
                      sizes: toggleInArray(filters.sizes, sz),
                    })
                  }
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:border-slate-400"
                >
                  <span>Size {sz}</span>
                  <X className="h-3.5 w-3.5 text-slate-400" />
                </button>
              ))}
              {filters.brands.map((brand) => (
                <button
                  key={brand}
                  type="button"
                  onClick={() =>
                    onChangeFilters({
                      ...filters,
                      brands: toggleInArray(filters.brands, brand),
                    })
                  }
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:border-slate-400"
                >
                  <span>{brand}</span>
                  <X className="h-3.5 w-3.5 text-slate-400" />
                </button>
              ))}
              {filters.maxPrice < MAX_CATALOG_PRICE && (
                <button
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, maxPrice: MAX_CATALOG_PRICE })}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium tabular-nums text-slate-700 hover:border-slate-400"
                >
                  <span>Up to {formatINR(filters.maxPrice)}</span>
                  <X className="h-3.5 w-3.5 text-slate-400" />
                </button>
              )}
              {filters.minRating > 0 && (
                <button
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, minRating: 0 })}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:border-slate-400"
                >
                  <span>{filters.minRating}+ stars</span>
                  <X className="h-3.5 w-3.5 text-slate-400" />
                </button>
              )}
              {filters.inStockOnly && (
                <button
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, inStockOnly: false })}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:border-slate-400"
                >
                  <span>In stock</span>
                  <X className="h-3.5 w-3.5 text-slate-400" />
                </button>
              )}
              {filters.codOnly && (
                <button
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, codOnly: false })}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:border-slate-400"
                >
                  <span>Pay on delivery</span>
                  <X className="h-3.5 w-3.5 text-slate-400" />
                </button>
              )}
              <button
                type="button"
                onClick={onResetFilters}
                className="cursor-pointer px-2 text-xs font-medium text-[#FB641B] hover:underline"
              >
                Reset
              </button>
            </div>
          )}

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isSaved={savedIds.includes(product.id)}
                  isCompared={compareIds.includes(product.id)}
                  showCompare
                  onSelect={onSelectProduct}
                  onQuickAdd={onQuickAdd}
                  onToggleSave={onToggleSave}
                  onToggleCompare={onToggleCompare}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-slate-200 bg-white px-6 py-16 text-center">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                No matching products found
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                Try broadening your price ceiling, switching collections, or clearing active search terms.
              </p>
              <button
                type="button"
                onClick={onResetFilters}
                className="mt-5 inline-flex h-10 cursor-pointer items-center rounded-md bg-[#FB641B] px-5 text-sm font-medium text-white hover:bg-[#E0520B]"
              >
                Reset all filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Slide-Over Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Product filters">
          <div
            className="fixed inset-0 bg-slate-950/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-xs flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <span className="font-display text-base font-semibold text-slate-950">
                Filter collection
              </span>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{filterPanelContent}</div>
            <div className="border-t border-slate-200 p-4">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="h-11 w-full cursor-pointer rounded-md bg-[#FB641B] text-sm font-medium text-white tabular-nums hover:bg-[#E0520B]"
              >
                Show {filteredProducts.length} results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
