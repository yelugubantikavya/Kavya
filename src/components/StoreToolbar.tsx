import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Bookmark, MapPin, Search, X } from 'lucide-react';
import { DEPARTMENT_META, DEPARTMENT_ORDER } from '../data/catalog';
import { Department, Product } from '../types/store';
import { formatINR, getDeliveryEstimate } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface StoreToolbarProps {
  products: Product[];
  searchQuery: string;
  recentSearches: string[];
  pincode: string;
  savedCount: number;
  onSubmitSearch: (query: string) => void;
  onSelectProduct: (productId: string) => void;
  onSelectDepartment: (department: Department) => void;
  onUpdatePincode: (pincode: string) => void;
  onOpenSaved: () => void;
  onClearRecentSearches: () => void;
}

export function StoreToolbar({
  products,
  searchQuery,
  recentSearches,
  pincode,
  savedCount,
  onSubmitSearch,
  onSelectProduct,
  onSelectDepartment,
  onUpdatePincode,
  onOpenSaved,
  onClearRecentSearches,
}: StoreToolbarProps) {
  const [draft, setDraft] = useState(searchQuery);
  const [searchOpen, setSearchOpen] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [pinDraft, setPinDraft] = useState(pincode);
  const [pinError, setPinError] = useState('');

  const searchRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraft(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    setPinDraft(pincode);
  }, [pincode]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
      if (pinRef.current && !pinRef.current.contains(event.target as Node)) {
        setPinOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSearchOpen(false);
        setPinOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const suggestions = useMemo(() => {
    const q = draft.trim().toLowerCase();
    if (!q) return { products: [], departments: [] as Department[] };

    const matchingProducts = products
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q) ||
          p.department.toLowerCase().includes(q)
      )
      .slice(0, 5);

    const matchingDepartments = DEPARTMENT_ORDER.filter(
      (dep) =>
        DEPARTMENT_META[dep].label.toLowerCase().includes(q) ||
        DEPARTMENT_META[dep].shortLabel.toLowerCase().includes(q)
    );

    return { products: matchingProducts, departments: matchingDepartments };
  }, [draft, products]);

  const estimate = useMemo(() => getDeliveryEstimate(pincode), [pincode]);

  const handleSearchForm = (e: FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    onSubmitSearch(draft.trim());
  };

  const handlePinSubmit = (e: FormEvent) => {
    e.preventDefault();
    const check = getDeliveryEstimate(pinDraft);
    if (!check.valid) {
      setPinError(check.message ?? 'Enter a valid 6-digit PIN code.');
      return;
    }
    setPinError('');
    onUpdatePincode(pinDraft.trim());
    setPinOpen(false);
  };

  return (
    <div className="border-b border-orange-200/70 bg-[#FFF7F3]">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:flex-nowrap sm:gap-5 sm:px-6 lg:px-8">
        {/* Live Search Input */}
        <div ref={searchRef} className="relative min-w-0 flex-1 max-w-2xl">
          <form onSubmit={handleSearchForm} role="search" className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400"
              strokeWidth={1.8}
            />
            <input
              type="text"
              value={draft}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setDraft(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Search Fashion, Mobiles, Electronics, Beauty, Toys, Appliances, Furniture, Books"
              aria-label="Search catalog"
              className="h-10 w-full rounded-md border border-orange-200/80 bg-white pl-10 pr-24 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#FB641B] focus:outline-none"
            />
            {draft && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setDraft('');
                  onSubmitSearch('');
                }}
                className="absolute right-[72px] inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="submit"
              className="absolute right-1.5 inline-flex h-7 cursor-pointer items-center rounded bg-[#FB641B] px-3 text-xs font-medium text-white transition-colors hover:bg-[#E0520B] whitespace-nowrap"
            >
              Search
            </button>
          </form>

          {searchOpen && (draft.trim().length > 0 || recentSearches.length > 0) && (
            <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg shadow-slate-900/8">
              {draft.trim().length === 0 ? (
                <div className="p-3">
                  <div className="mb-2 flex items-center justify-between px-1.5">
                    <span className="text-xs font-medium text-slate-500">Recent searches</span>
                    <button
                      type="button"
                      onClick={onClearRecentSearches}
                      className="cursor-pointer text-xs text-slate-500 hover:text-slate-900"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="flex flex-col">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => {
                          setDraft(term);
                          setSearchOpen(false);
                          onSubmitSearch(term);
                        }}
                        className="flex cursor-pointer items-center justify-between rounded-md px-2 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                      >
                        <span className="truncate">{term}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {suggestions.departments.length > 0 && (
                    <div className="p-2">
                      {suggestions.departments.map((dep) => (
                        <button
                          key={dep}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            onSelectDepartment(dep);
                          }}
                          className="flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-left text-sm text-slate-800 hover:bg-slate-50"
                        >
                          <span>
                            Browse <span className="font-medium text-[#FB641B]">{DEPARTMENT_META[dep].label}</span>
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                        </button>
                      ))}
                    </div>
                  )}

                  {suggestions.products.length > 0 ? (
                    <div className="p-2">
                      {suggestions.products.map((product) => (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            onSelectProduct(product.id);
                          }}
                          className="flex w-full cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-left transition-colors hover:bg-slate-50"
                        >
                          <ProductVisual
                            title={product.title}
                            imageUrl={product.imageUrl}
                            vectorKind={product.vectorKind}
                            colorHex={product.colors[0]?.hex}
                            accentHex={product.colors[0]?.accentHex}
                            className="h-10 w-12 shrink-0 rounded"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-slate-900">
                              {product.title}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {product.brand} · {DEPARTMENT_META[product.department].shortLabel}
                            </p>
                          </div>
                          <span className="text-sm font-semibold tabular-nums text-slate-900 shrink-0">
                            {formatINR(product.price)}
                          </span>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          onSubmitSearch(draft.trim());
                        }}
                        className="mt-1 flex w-full cursor-pointer items-center justify-center rounded-md py-2 text-xs font-medium text-[#FB641B] hover:bg-[#FFF4EE]"
                      >
                        View all results for &ldquo;{draft.trim()}&rdquo;
                      </button>
                    </div>
                  ) : (
                    <div className="px-4 py-5 text-center text-sm text-slate-500">
                      No matching items for &ldquo;{draft.trim()}&rdquo;. Press Enter to search full catalog.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Utility Controls: Delivery Pincode & Saved */}
        <div className="flex w-full items-center justify-between gap-4 sm:w-auto sm:justify-end shrink-0">
          <div ref={pinRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setPinError('');
                setPinOpen((prev) => !prev);
              }}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md px-2 text-xs font-medium text-slate-700 transition-colors hover:bg-orange-100/70 hover:text-slate-950 whitespace-nowrap"
            >
              <MapPin className="h-3.5 w-3.5 text-[#FB641B] shrink-0" strokeWidth={1.9} />
              <span className="tabular-nums">
                {estimate.valid ? `${estimate.cityHint} ${pincode}` : 'Check delivery PIN'}
              </span>
            </button>

            {pinOpen && (
              <div className="absolute left-0 top-[calc(100%+6px)] z-30 w-72 rounded-lg border border-slate-200 bg-white p-4 shadow-lg shadow-slate-900/10 sm:left-auto sm:right-0">
                <p className="text-sm font-semibold text-slate-900">Delivery location</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Check accurate arrival dates and Cash on Delivery eligibility.
                </p>
                <form onSubmit={handlePinSubmit} className="mt-3 flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pinDraft}
                    onChange={(e) => {
                      setPinDraft(e.target.value.replace(/\D/g, ''));
                      setPinError('');
                    }}
                    placeholder="560001"
                    aria-label="Enter 6-digit PIN code"
                    className="h-9 min-w-0 flex-1 rounded-md border border-slate-300 px-3 text-sm tabular-nums text-slate-900 focus:border-[#FB641B] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-9 cursor-pointer rounded-md bg-[#FB641B] px-3.5 text-xs font-medium text-white hover:bg-[#E0520B] whitespace-nowrap"
                  >
                    Apply
                  </button>
                </form>
                {pinError && <p className="mt-2 text-xs text-red-600">{pinError}</p>}
                {!pinError && estimate.valid && (
                  <p className="mt-2.5 text-xs text-[#0F7B43]">
                    Estimated delivery by {estimate.dateLabel} · Pay on delivery available
                  </p>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenSaved}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md px-2 text-xs font-medium text-slate-700 transition-colors hover:bg-orange-100/70 hover:text-slate-950 whitespace-nowrap"
          >
            <Bookmark className="h-3.5 w-3.5 text-[#FB641B] shrink-0" strokeWidth={1.9} />
            <span className="tabular-nums">{savedCount > 0 ? `Saved (${savedCount})` : 'Saved'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
