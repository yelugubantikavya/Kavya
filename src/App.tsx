import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CartCheckoutDrawer, DrawerMode } from './components/CartCheckoutDrawer';
import { CatalogView } from './components/CatalogView';
import { CompareModal } from './components/CompareModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { OrdersView } from './components/OrdersView';
import { ProductDetailView, PurchaseAddons } from './components/ProductDetailView';
import { StoreToolbar } from './components/StoreToolbar';
import { INITIAL_ORDERS, INITIAL_PRODUCTS, MAX_CATALOG_PRICE } from './data/catalog';
import {
  AppView,
  CartItem,
  DeliveryAddress,
  Department,
  FilterState,
  InfoModalTopic,
  Order,
  PaymentMethod,
  Product,
  ProductReview,
} from './types/store';
import { getDeliveryEstimate } from './utils/format';

const STORAGE_KEYS = {
  cart: 'kartbay_cart_v1',
  saved: 'kartbay_saved_v1',
  orders: 'kartbay_orders_v1',
  reviews: 'kartbay_reviews_v1',
  pincode: 'kartbay_pincode_v1',
  address: 'kartbay_address_v1',
  recent: 'kartbay_recent_v1',
};

const DEFAULT_FILTERS: FilterState = {
  department: 'all',
  subcategories: [],
  brands: [],
  sizes: [],
  occasions: [],
  collectionAttrs: [],
  maxPrice: MAX_CATALOG_PRICE,
  minRating: 0,
  inStockOnly: false,
  codOnly: false,
  query: '',
  sort: 'featured',
};

const DEFAULT_ADDRESS: DeliveryAddress = {
  fullName: 'Kavya Y.',
  phone: '9845012345',
  line1: '42 Indiranagar 12th Main',
  line2: 'Near Metro Station',
  city: 'Bengaluru',
  state: 'Karnataka',
  pincode: '560038',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [view, setView] = useState<AppView>({ name: 'home' });
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [cart, setCart] = useState<CartItem[]>(() => readStorage(STORAGE_KEYS.cart, []));
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.saved, ['kb-audio-01'])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [customReviews, setCustomReviews] = useState<Record<string, ProductReview[]>>(() =>
    readStorage(STORAGE_KEYS.reviews, {})
  );
  const [pincode, setPincode] = useState<string>(() =>
    readStorage(STORAGE_KEYS.pincode, '560001')
  );
  const [savedAddress, setSavedAddress] = useState<DeliveryAddress>(() =>
    readStorage(STORAGE_KEYS.address, DEFAULT_ADDRESS)
  );
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.recent, ['5G Phone', 'Niacinamide Serum', 'Oak Desk'])
  );

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<DrawerMode>('cart');
  const [infoTopic, setInfoTopic] = useState<InfoModalTopic>(null);
  const [toast, setToast] = useState<{ text: string; actionLabel?: string; onAction?: () => void } | null>(
    null
  );
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore storage quota exceptions
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota exceptions
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore storage quota exceptions
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(customReviews));
    } catch {
      // Ignore storage quota exceptions
    }
  }, [customReviews]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.pincode, JSON.stringify(pincode));
    } catch {
      // Ignore storage quota exceptions
    }
  }, [pincode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.address, JSON.stringify(savedAddress));
    } catch {
      // Ignore storage quota exceptions
    }
  }, [savedAddress]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.recent, JSON.stringify(recentSearches));
    } catch {
      // Ignore storage quota exceptions
    }
  }, [recentSearches]);

  const showToast = useCallback(
    (text: string, actionLabel?: string, onAction?: () => void) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ text, actionLabel, onAction });
      toastTimerRef.current = window.setTimeout(() => setToast(null), 3000);
    },
    []
  );

  const products = useMemo<Product[]>(() => {
    return INITIAL_PRODUCTS.map((base) => {
      const added = customReviews[base.id];
      if (!added || added.length === 0) return base;
      const mergedReviews = [...added, ...base.reviews];
      const totalCount = base.reviewCount + added.length;
      const weightedSum =
        base.rating * base.reviewCount + added.reduce((sum, r) => sum + r.rating, 0);
      return {
        ...base,
        reviews: mergedReviews,
        reviewCount: totalCount,
        rating: Number((weightedSum / totalCount).toFixed(1)),
      };
    });
  }, [customReviews]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openHome = () => {
    setView({ name: 'home' });
    setFilters((prev) => ({ ...prev, query: '' }));
    scrollToTop();
  };

  const openDepartment = (department: Department | 'all' = 'all') => {
    setFilters({
      ...DEFAULT_FILTERS,
      department,
    });
    setView({ name: 'catalog' });
    scrollToTop();
  };

  const openProduct = (productId: string) => {
    setView({ name: 'product', productId });
    scrollToTop();
  };

  const openOrders = (tab: 'orders' | 'saved' = 'orders') => {
    setView({ name: 'orders', tab });
    scrollToTop();
  };

  const handleSubmitSearch = (query: string) => {
    const trimmed = query.trim();
    if (trimmed) {
      setRecentSearches((prev) => [
        trimmed,
        ...prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, 5));
      setFilters({
        ...DEFAULT_FILTERS,
        query: trimmed,
      });
      setView({ name: 'catalog' });
      scrollToTop();
    } else if (view.name === 'catalog') {
      setFilters((prev) => ({ ...prev, query: '' }));
    }
  };

  const addItemToCart = useCallback(
    (
      product: Product,
      colorIndex: number,
      sizeIndex: number,
      openCheckout = false,
      addons?: PurchaseAddons
    ) => {
      const color = product.colors[colorIndex] ?? product.colors[0];
      const size =
        product.sizes[sizeIndex] ??
        product.sizes.find((s) => s.inStock) ??
        product.sizes[0];
      if (!product.inStock || !size?.inStock) return;

      const basePrice = product.price + size.priceDelta;
      const unitPrice = Math.max(199, basePrice + (addons?.priceAdjustment ?? 0));
      const unitMrp = product.mrp + size.priceDelta;
      const addonsTag = addons?.addonsLabel ?? '';
      const key = `${product.id}::${color.name}::${size.label}::${addonsTag}`;

      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, quantity: Math.min(10, item.quantity + 1) } : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            title: product.title,
            brand: product.brand,
            price: unitPrice,
            mrp: unitMrp,
            colorName: color.name,
            colorHex: color.hex,
            accentHex: color.accentHex,
            sizeLabel: size.label,
            addonsLabel: addons?.addonsLabel,
            quantity: 1,
            imageUrl: product.imageUrl,
            vectorKind: product.vectorKind,
            codEligible: product.codEligible,
          },
        ];
      });

      if (openCheckout) {
        setDrawerMode('address');
        setDrawerOpen(true);
      } else {
        showToast(`Added ${product.title} to cart`, 'View cart', () => {
          setDrawerMode('cart');
          setDrawerOpen(true);
        });
      }
    },
    [showToast]
  );

  const handleQuickAdd = useCallback(
    (product: Product) => {
      const firstSize = Math.max(0, product.sizes.findIndex((s) => s.inStock));
      addItemToCart(product, 0, firstSize, false);
    },
    [addItemToCart]
  );

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: Math.min(10, item.quantity + delta) } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleSaveForLater = (item: CartItem) => {
    setCart((prev) => prev.filter((entry) => entry.key !== item.key));
    setSavedIds((prev) => (prev.includes(item.productId) ? prev : [item.productId, ...prev]));
    showToast(`Saved ${item.title} for later`);
  };

  const handleToggleSave = (productId: string) => {
    const target = products.find((p) => p.id === productId);
    setSavedIds((prev) => {
      const exists = prev.includes(productId);
      if (target) {
        showToast(exists ? `Removed ${target.title} from saved` : `Saved ${target.title}`);
      }
      return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
    });
  };

  const handleToggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 3) {
        showToast('Compare up to 3 products at a time');
        return prev;
      }
      return [...prev, productId];
    });
  };

  const handlePlaceOrder = (payload: {
    address: DeliveryAddress;
    paymentMethod: PaymentMethod;
    paymentSummary: string;
    couponCode?: string;
    couponDiscount: number;
    deliveryFee: number;
    mrpTotal: number;
    productDiscount: number;
    total: number;
  }): Order => {
    const nextNumber =
      orders.reduce((max, ord) => {
        const parsed = Number(ord.id.replace(/\D/g, ''));
        return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
      }, 1041) + 1;

    const estimate = getDeliveryEstimate(payload.address.pincode);
    const today = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const newOrder: Order = {
      id: `KB-${nextNumber}`,
      placedAt: today,
      estimatedDelivery: estimate.valid
        ? `Expected by ${estimate.dateLabel}`
        : 'Expected in 3–4 business days',
      status: 'preparing',
      paymentMethod: payload.paymentMethod,
      paymentSummary: payload.paymentSummary,
      address: payload.address,
      items: [...cart],
      mrpTotal: payload.mrpTotal,
      productDiscount: payload.productDiscount,
      couponCode: payload.couponCode,
      couponDiscount: payload.couponDiscount,
      deliveryFee: payload.deliveryFee,
      total: payload.total,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setSavedAddress(payload.address);
    setPincode(payload.address.pincode);
    setCart([]);
    return newOrder;
  };

  const handleOrderAgain = (order: Order) => {
    setCart((prev) => {
      const next = [...prev];
      order.items.forEach((orderItem) => {
        const idx = next.findIndex((c) => c.key === orderItem.key);
        if (idx >= 0) {
          next[idx] = {
            ...next[idx],
            quantity: Math.min(10, next[idx].quantity + orderItem.quantity),
          };
        } else {
          next.push({ ...orderItem });
        }
      });
      return next;
    });
    setDrawerMode('cart');
    setDrawerOpen(true);
  };

  const handleCancelOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId && order.status === 'preparing'
          ? { ...order, status: 'cancelled', estimatedDelivery: 'Order cancelled' }
          : order
      )
    );
    showToast(`Order #${orderId} cancelled`);
  };

  const handleAddReview = (
    productId: string,
    review: Omit<ProductReview, 'id' | 'date' | 'verified'>
  ) => {
    const created: ProductReview = {
      ...review,
      id: `usr-${Date.now()}`,
      date: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      verified: true,
    };
    setCustomReviews((prev) => ({
      ...prev,
      [productId]: [created, ...(prev[productId] ?? [])],
    }));
    showToast('Thank you — your review is now live');
  };

  const selectedProduct =
    view.name === 'product'
      ? products.find((p) => p.id === view.productId) ?? products[0]
      : null;

  const comparedProducts = useMemo(
    () =>
      compareIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [compareIds, products]
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F6F4] text-slate-900">
      <Header
        activeView={view}
        activeDepartment={filters.department}
        cartCount={cartCount}
        onGoHome={openHome}
        onSelectDepartment={(dep) => openDepartment(dep)}
        onOpenOrders={() => openOrders('orders')}
        onOpenCart={() => {
          setDrawerMode('cart');
          setDrawerOpen(true);
        }}
      />

      <StoreToolbar
        products={products}
        searchQuery={filters.query}
        recentSearches={recentSearches}
        pincode={pincode}
        savedCount={savedIds.length}
        onSubmitSearch={handleSubmitSearch}
        onSelectProduct={openProduct}
        onSelectDepartment={(dep) => openDepartment(dep)}
        onUpdatePincode={(pin) => {
          setPincode(pin);
          showToast(`Delivery PIN updated to ${pin}`);
        }}
        onOpenSaved={() => openOrders('saved')}
        onClearRecentSearches={() => setRecentSearches([])}
      />

      <main className="flex-1">
        {view.name === 'home' && (
          <HomeView
            products={products}
            savedIds={savedIds}
            onBrowseCatalog={(dep = 'all') => openDepartment(dep)}
            onSelectProduct={openProduct}
            onQuickAdd={handleQuickAdd}
            onToggleSave={handleToggleSave}
          />
        )}

        {view.name === 'catalog' && (
          <CatalogView
            products={products}
            filters={filters}
            savedIds={savedIds}
            compareIds={compareIds}
            onChangeFilters={setFilters}
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            onGoHome={openHome}
            onSelectProduct={openProduct}
            onQuickAdd={handleQuickAdd}
            onToggleSave={handleToggleSave}
            onToggleCompare={handleToggleCompare}
          />
        )}

        {view.name === 'product' && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            allProducts={products}
            savedIds={savedIds}
            compareIds={compareIds}
            pincode={pincode}
            onUpdatePincode={(pin) => {
              setPincode(pin);
              showToast(`Delivery estimates updated for ${pin}`);
            }}
            onGoHome={openHome}
            onSelectDepartment={(dep) => openDepartment(dep)}
            onSelectProduct={openProduct}
            onAddToCart={(prod, cIdx, sIdx, addons) =>
              addItemToCart(prod, cIdx, sIdx, false, addons)
            }
            onBuyNow={(prod, cIdx, sIdx, addons) =>
              addItemToCart(prod, cIdx, sIdx, true, addons)
            }
            onQuickAdd={handleQuickAdd}
            onToggleSave={handleToggleSave}
            onToggleCompare={handleToggleCompare}
            onAddReview={handleAddReview}
          />
        )}

        {view.name === 'orders' && (
          <OrdersView
            activeTab={view.tab}
            orders={orders}
            products={products}
            savedIds={savedIds}
            onChangeTab={(tab) => setView({ name: 'orders', tab })}
            onGoHome={openHome}
            onBrowseCatalog={() => openDepartment('all')}
            onSelectProduct={openProduct}
            onQuickAdd={handleQuickAdd}
            onToggleSave={handleToggleSave}
            onOrderAgain={handleOrderAgain}
            onCancelOrder={handleCancelOrder}
          />
        )}
      </main>

      <Footer
        infoTopic={infoTopic}
        onSelectDepartment={(dep) => openDepartment(dep)}
        onOpenOrders={(tab) => openOrders(tab)}
        onOpenInfo={setInfoTopic}
      />

      <CartCheckoutDrawer
        open={drawerOpen}
        initialMode={drawerMode}
        items={cart}
        savedAddress={savedAddress}
        pincode={pincode}
        onClose={() => setDrawerOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onSaveForLater={handleSaveForLater}
        onPlaceOrder={handlePlaceOrder}
        onTrackOrder={() => openOrders('orders')}
        onBrowseStore={() => openDepartment('all')}
      />

      <CompareModal
        products={comparedProducts}
        modalOpen={compareOpen}
        onOpenModal={() => setCompareOpen(true)}
        onCloseModal={() => setCompareOpen(false)}
        onRemove={(id) => {
          setCompareIds((prev) => {
            const next = prev.filter((item) => item !== id);
            if (next.length < 2) setCompareOpen(false);
            return next;
          });
        }}
        onClear={() => {
          setCompareIds([]);
          setCompareOpen(false);
        }}
        onSelectProduct={openProduct}
        onQuickAdd={handleQuickAdd}
      />

      {/* Quiet Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-4 rounded-lg bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-lg shadow-slate-900/20"
        >
          <span>{toast.text}</span>
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              onClick={() => {
                setToast(null);
                toast.onAction?.();
              }}
              className="cursor-pointer font-semibold text-[#FFA06B] hover:underline whitespace-nowrap"
            >
              {toast.actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
