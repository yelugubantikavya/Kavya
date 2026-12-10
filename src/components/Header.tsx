import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { AppView, Department } from '../types/store';

interface HeaderProps {
  activeView: AppView;
  activeDepartment: Department | 'all';
  cartCount: number;
  onGoHome: () => void;
  onSelectDepartment: (department: Department | 'all') => void;
  onOpenOrders: () => void;
  onOpenCart: () => void;
}

const NAV_ITEMS: { id: Department | 'all' | 'orders'; label: string }[] = [
  { id: 'fashion', label: 'Fashion' },
  { id: 'mobiles', label: 'Mobiles' },
  { id: 'electronics', label: 'Electronics' },
  { id: 'all', label: 'Collections' },
  { id: 'orders', label: 'Orders' },
];

export function Header({
  activeView,
  activeDepartment,
  cartCount,
  onGoHome,
  onSelectDepartment,
  onOpenOrders,
  onOpenCart,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isNavActive = (id: Department | 'all' | 'orders') => {
    if (id === 'orders') return activeView.name === 'orders';
    if (id === 'all') return activeView.name === 'catalog' && activeDepartment === 'all';
    return activeView.name === 'catalog' && activeDepartment === id;
  };

  const handleNavClick = (id: Department | 'all' | 'orders') => {
    setMobileMenuOpen(false);
    if (id === 'orders') {
      onOpenOrders();
    } else {
      onSelectDepartment(id);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E0520B] bg-[#FB641B] text-white">
      <div className="mx-auto flex h-[60px] max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onGoHome();
          }}
          className="cursor-pointer font-display text-xl font-bold tracking-tight text-white transition-opacity duration-150 hover:opacity-90 whitespace-nowrap shrink-0"
        >
          KartBay
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav aria-label="Primary collections" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative cursor-pointer py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-white font-semibold'
                    : 'text-orange-50/90 hover:text-white'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-[19px] h-0.5 bg-white transition-opacity duration-150 ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open cart, ${cartCount} items`}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md bg-white px-4 text-sm font-semibold text-[#C84307] transition-colors duration-150 hover:bg-orange-50 whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" strokeWidth={2} />
            <span className="tabular-nums">{cartCount > 0 ? `Cart (${cartCount})` : 'Cart'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md text-white transition-colors hover:bg-[#E0520B] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile collapsible navigation drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile collections"
          className="border-t border-orange-200 bg-white px-4 py-3 text-slate-900 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex h-11 cursor-pointer items-center justify-between rounded-md px-3 text-left text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#FFF4EE] text-[#FB641B]'
                      : 'text-slate-700 hover:bg-orange-50/60'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
