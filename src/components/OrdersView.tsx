import { useState } from 'react';
import { ChevronDown, ChevronRight, ChevronUp } from 'lucide-react';
import { Order, OrderStatus, Product } from '../types/store';
import { formatINR } from '../utils/format';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';

interface OrdersViewProps {
  activeTab: 'orders' | 'saved';
  orders: Order[];
  products: Product[];
  savedIds: string[];
  onChangeTab: (tab: 'orders' | 'saved') => void;
  onGoHome: () => void;
  onBrowseCatalog: () => void;
  onSelectProduct: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
  onToggleSave: (productId: string) => void;
  onOrderAgain: (order: Order) => void;
  onCancelOrder: (orderId: string) => void;
}

const STAGES: { key: OrderStatus; label: string }[] = [
  { key: 'preparing', label: 'Confirmed' },
  { key: 'packed', label: 'Packed' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'out_for_delivery', label: 'Out for delivery' },
  { key: 'delivered', label: 'Delivered' },
];

const STATUS_LABEL: Record<OrderStatus, string> = {
  preparing: 'Preparing shipment',
  packed: 'Packed',
  shipped: 'Shipped',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export function OrdersView({
  activeTab,
  orders,
  products,
  savedIds,
  onChangeTab,
  onGoHome,
  onBrowseCatalog,
  onSelectProduct,
  onQuickAdd,
  onToggleSave,
  onOrderAgain,
  onCancelOrder,
}: OrdersViewProps) {
  const [expandedInvoiceId, setExpandedInvoiceId] = useState<string | null>(null);
  const savedProducts = products.filter((p) => savedIds.includes(p.id));

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500">
        <button type="button" onClick={onGoHome} className="cursor-pointer hover:text-slate-900">
          Home
        </button>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <span className="font-medium text-slate-800">
          {activeTab === 'orders' ? 'Orders' : 'Saved items'}
        </span>
      </nav>

      <div className="mt-3 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            {activeTab === 'orders' ? 'Your orders' : 'Saved items'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {activeTab === 'orders'
              ? 'Track live shipment progress, inspect tax receipts, or reorder past items.'
              : 'Items bookmarked for quick comparison or later checkout.'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Account sections"
          className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 self-start sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'orders'}
            onClick={() => onChangeTab('orders')}
            className={`h-9 cursor-pointer rounded-md px-4 text-xs font-medium tabular-nums transition-colors whitespace-nowrap ${
              activeTab === 'orders'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Orders ({orders.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'saved'}
            onClick={() => onChangeTab('saved')}
            className={`h-9 cursor-pointer rounded-md px-4 text-xs font-medium tabular-nums transition-colors whitespace-nowrap ${
              activeTab === 'saved'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Saved ({savedProducts.length})
          </button>
        </div>
      </div>

      {activeTab === 'orders' ? (
        orders.length > 0 ? (
          <div className="mt-6 space-y-6">
            {orders.map((order) => {
              const stageIndex = STAGES.findIndex((s) => s.key === order.status);
              const invoiceOpen = expandedInvoiceId === order.id;

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  {/* Order Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50/70 px-5 py-4 sm:px-6">
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-600 tabular-nums">
                      <span>
                        Order{' '}
                        <span className="font-mono font-semibold text-slate-950">#{order.id}</span>
                      </span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span>Placed {order.placedAt}</span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span>{order.paymentSummary}</span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="font-semibold text-slate-950">
                        Total {formatINR(order.total)}
                      </span>
                    </div>

                    <span
                      className={`text-xs font-semibold ${
                        order.status === 'cancelled'
                          ? 'text-red-700'
                          : order.status === 'delivered'
                            ? 'text-[#0F7B43]'
                            : 'text-[#FB641B]'
                      }`}
                    >
                      {STATUS_LABEL[order.status]}
                    </span>
                  </div>

                  <div className="p-5 sm:p-6">
                    {/* Shipment Progress Stepper */}
                    {order.status !== 'cancelled' && (
                      <div className="mb-6">
                        <p className="text-sm font-medium text-slate-900">
                          {order.estimatedDelivery}
                        </p>
                        <ol className="mt-3 grid grid-cols-5 gap-2">
                          {STAGES.map((stage, idx) => {
                            const reached = idx <= stageIndex;
                            return (
                              <li key={stage.key} className="space-y-1.5">
                                <div
                                  className={`h-1.5 w-full rounded-full ${
                                    reached ? 'bg-[#FB641B]' : 'bg-slate-200'
                                  }`}
                                />
                                <span
                                  className={`block truncate text-[11px] ${
                                    reached ? 'font-medium text-slate-900' : 'text-slate-400'
                                  }`}
                                >
                                  {stage.label}
                                </span>
                              </li>
                            );
                          })}
                        </ol>
                      </div>
                    )}

                    {/* Items */}
                    <ul className="divide-y divide-slate-100">
                      {order.items.map((item) => (
                        <li key={item.key} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(item.productId)}
                            className="cursor-pointer shrink-0"
                          >
                            <ProductVisual
                              title={item.title}
                              imageUrl={item.imageUrl}
                              vectorKind={item.vectorKind}
                              colorHex={item.colorHex}
                              accentHex={item.accentHex}
                              className="h-16 w-20 rounded-md"
                            />
                          </button>
                          <div className="min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={() => onSelectProduct(item.productId)}
                              className="cursor-pointer truncate text-left text-sm font-semibold text-slate-950 hover:text-[#FB641B]"
                            >
                              {item.title}
                            </button>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {item.brand} · {item.colorName} · {item.sizeLabel} · Qty {item.quantity}
                              {item.addonsLabel ? ` · ${item.addonsLabel}` : ''}
                            </p>
                          </div>
                          <span className="text-sm font-semibold tabular-nums text-slate-900 shrink-0">
                            {formatINR(item.price * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {/* Footer actions */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedInvoiceId((prev) => (prev === order.id ? null : order.id))
                        }
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-950"
                      >
                        <span>{invoiceOpen ? 'Hide receipt summary' : 'View receipt summary'}</span>
                        {invoiceOpen ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>

                      <div className="flex items-center gap-3">
                        {order.status === 'preparing' && (
                          <button
                            type="button"
                            onClick={() => onCancelOrder(order.id)}
                            className="h-9 cursor-pointer rounded-md border border-slate-300 px-3.5 text-xs font-medium text-red-700 hover:bg-red-50 whitespace-nowrap"
                          >
                            Cancel order
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onOrderAgain(order)}
                          className="h-9 cursor-pointer rounded-md border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-900 hover:border-[#FB641B] hover:text-[#FB641B] whitespace-nowrap"
                        >
                          Order again
                        </button>
                      </div>
                    </div>

                    {invoiceOpen && (
                      <div className="mt-4 grid grid-cols-1 gap-6 border-t border-slate-200 pt-4 text-xs sm:grid-cols-2">
                        <div className="text-slate-600">
                          <p className="font-semibold text-slate-900">Delivery address</p>
                          <p className="mt-1">{order.address.fullName}</p>
                          <p>
                            {order.address.line1}
                            {order.address.line2 ? `, ${order.address.line2}` : ''}
                          </p>
                          <p>
                            {order.address.city}, {order.address.state} {order.address.pincode}
                          </p>
                          <p className="mt-0.5 tabular-nums">Phone: {order.address.phone}</p>
                        </div>
                        <dl className="space-y-1.5 tabular-nums">
                          <div className="flex justify-between text-slate-600">
                            <dt>Total MRP</dt>
                            <dd>{formatINR(order.mrpTotal)}</dd>
                          </div>
                          {order.productDiscount > 0 && (
                            <div className="flex justify-between text-[#0F7B43]">
                              <dt>Product discount</dt>
                              <dd>−{formatINR(order.productDiscount)}</dd>
                            </div>
                          )}
                          {order.couponDiscount > 0 && (
                            <div className="flex justify-between text-[#0F7B43]">
                              <dt>Coupon ({order.couponCode})</dt>
                              <dd>−{formatINR(order.couponDiscount)}</dd>
                            </div>
                          )}
                          <div className="flex justify-between text-slate-600">
                            <dt>Delivery</dt>
                            <dd>{order.deliveryFee === 0 ? 'Free' : formatINR(order.deliveryFee)}</dd>
                          </div>
                          <div className="flex justify-between border-t border-slate-200 pt-1.5 font-semibold text-slate-950">
                            <dt>Grand total</dt>
                            <dd>{formatINR(order.total)}</dd>
                          </div>
                        </dl>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
            <h2 className="font-display text-lg font-semibold text-slate-900">No orders yet</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Completed orders will show up here with delivery milestones and receipts.
            </p>
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="mt-5 h-10 cursor-pointer rounded-md bg-[#FB641B] px-5 text-sm font-medium text-white hover:bg-[#E0520B]"
            >
              Start shopping
            </button>
          </div>
        )
      ) : savedProducts.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {savedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isSaved
              onSelect={onSelectProduct}
              onQuickAdd={onQuickAdd}
              onToggleSave={onToggleSave}
            />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
          <h2 className="font-display text-lg font-semibold text-slate-900">No saved items yet</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Select the heart icon on any product to bookmark it here.
          </p>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="mt-5 h-10 cursor-pointer rounded-md bg-[#FB641B] px-5 text-sm font-medium text-white hover:bg-[#E0520B]"
          >
            Explore catalog
          </button>
        </div>
      )}
    </div>
  );
}
