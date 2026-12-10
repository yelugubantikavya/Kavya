import { X } from 'lucide-react';
import { Product } from '../types/store';
import { formatINR, getDiscountPercent } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface CompareModalProps {
  products: Product[];
  modalOpen: boolean;
  onOpenModal: () => void;
  onCloseModal: () => void;
  onRemove: (productId: string) => void;
  onClear: () => void;
  onSelectProduct: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export function CompareModal({
  products,
  modalOpen,
  onOpenModal,
  onCloseModal,
  onRemove,
  onClear,
  onSelectProduct,
  onQuickAdd,
}: CompareModalProps) {
  if (products.length === 0) return null;

  return (
    <>
      {/* Subtle sticky bottom tray only visible after the user selects items to compare */}
      {!modalOpen && (
        <div className="fixed bottom-4 left-1/2 z-30 flex w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white px-4 py-2.5 shadow-lg shadow-slate-900/12">
          <div className="flex min-w-0 items-center gap-3 overflow-x-auto">
            <span className="text-xs font-semibold tabular-nums text-slate-800 whitespace-nowrap">
              Compare ({products.length}/3)
            </span>
            {products.map((item) => (
              <div key={item.id} className="flex items-center gap-1.5 text-xs text-slate-600 shrink-0">
                <span className="max-w-[110px] truncate">{item.title}</span>
                <button
                  type="button"
                  aria-label={`Remove ${item.title} from comparison`}
                  onClick={() => onRemove(item.id)}
                  className="cursor-pointer rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClear}
              className="cursor-pointer px-2 text-xs text-slate-500 hover:text-slate-900 whitespace-nowrap"
            >
              Clear
            </button>
            <button
              type="button"
              disabled={products.length < 2}
              onClick={onOpenModal}
              className="h-8 cursor-pointer rounded-md bg-[#FB641B] px-3.5 text-xs font-medium text-white hover:bg-[#E0520B] disabled:cursor-not-allowed disabled:bg-slate-300 whitespace-nowrap"
            >
              Compare now
            </button>
          </div>
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Compare products side by side"
          onClick={onCloseModal}
        >
          <div
            className="max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="font-display text-lg font-bold text-slate-950">
                Side-by-side comparison
              </h2>
              <button
                type="button"
                aria-label="Close comparison"
                onClick={onCloseModal}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-auto p-6">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead>
                  <tr>
                    <th className="w-36 pb-4 align-bottom text-xs font-medium text-slate-500">
                      Product
                    </th>
                    {products.map((product) => (
                      <th key={product.id} className="w-56 px-3 pb-4 align-top font-normal">
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => {
                              onCloseModal();
                              onSelectProduct(product.id);
                            }}
                            className="block w-full cursor-pointer overflow-hidden rounded-lg bg-[#EBEEF3]"
                          >
                            <ProductVisual
                              title={product.title}
                              imageUrl={product.imageUrl}
                              vectorKind={product.vectorKind}
                              colorHex={product.colors[0]?.hex}
                              accentHex={product.colors[0]?.accentHex}
                              className="aspect-[4/3] w-full"
                            />
                          </button>
                          <button
                            type="button"
                            aria-label={`Remove ${product.title}`}
                            onClick={() => onRemove(product.id)}
                            className="absolute right-2 top-2 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded bg-white/90 text-slate-600 hover:bg-white hover:text-slate-950"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="mt-2.5 text-xs text-slate-500">{product.brand}</p>
                        <button
                          type="button"
                          onClick={() => {
                            onCloseModal();
                            onSelectProduct(product.id);
                          }}
                          className="mt-0.5 block cursor-pointer truncate text-left text-sm font-semibold text-slate-950 hover:text-[#FB641B]"
                        >
                          {product.title}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 text-xs tabular-nums">
                  <tr>
                    <td className="py-3 text-slate-500">Price</td>
                    {products.map((p) => (
                      <td key={p.id} className="px-3 py-3 font-semibold text-slate-950">
                        {formatINR(p.price)}{' '}
                        {getDiscountPercent(p.price, p.mrp) > 0 && (
                          <span className="font-medium text-[#0F7B43]">
                            ({getDiscountPercent(p.price, p.mrp)}% off)
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 text-slate-500">Rating</td>
                    {products.map((p) => (
                      <td key={p.id} className="px-3 py-3 text-slate-800">
                        {p.rating.toFixed(1)} / 5 ({p.reviewCount.toLocaleString('en-IN')})
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 text-slate-500">Availability</td>
                    {products.map((p) => (
                      <td
                        key={p.id}
                        className={`px-3 py-3 font-medium ${
                          p.inStock ? 'text-[#0F7B43]' : 'text-red-700'
                        }`}
                      >
                        {p.inStock ? 'In stock' : 'Out of stock'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 text-slate-500">Pay on delivery</td>
                    {products.map((p) => (
                      <td key={p.id} className="px-3 py-3 text-slate-800">
                        {p.codEligible ? 'Eligible' : 'Prepaid only'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 text-slate-500">Returns</td>
                    {products.map((p) => (
                      <td key={p.id} className="px-3 py-3 text-slate-800">
                        {p.returnWindowDays} days
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 text-slate-500">Warranty</td>
                    {products.map((p) => (
                      <td key={p.id} className="px-3 py-3 text-slate-800">
                        {p.warranty}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 text-slate-500">Seller</td>
                    {products.map((p) => (
                      <td key={p.id} className="px-3 py-3 text-slate-800">
                        {p.seller} ({p.sellerRating.toFixed(1)})
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 text-slate-500">Model / SKU</td>
                    {products.map((p) => (
                      <td key={p.id} className="px-3 py-3 font-mono text-slate-700">
                        {p.sku}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 text-slate-500">Key spec 1</td>
                    {products.map((p) => (
                      <td key={p.id} className="px-3 py-3 text-slate-800">
                        {p.specs[1] ? `${p.specs[1].label}: ${p.specs[1].value}` : '—'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 text-slate-500">Key spec 2</td>
                    {products.map((p) => (
                      <td key={p.id} className="px-3 py-3 text-slate-800">
                        {p.specs[2] ? `${p.specs[2].label}: ${p.specs[2].value}` : '—'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="pt-4" />
                    {products.map((p) => (
                      <td key={p.id} className="px-3 pt-4">
                        <button
                          type="button"
                          disabled={!p.inStock}
                          onClick={() => onQuickAdd(p)}
                          className="h-9 w-full cursor-pointer rounded-md bg-[#FB641B] text-xs font-semibold text-white hover:bg-[#E0520B] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                        >
                          {p.inStock ? 'Add to cart' : 'Unavailable'}
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
