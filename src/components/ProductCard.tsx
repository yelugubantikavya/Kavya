import { useState } from 'react';
import { Check, Heart, Star } from 'lucide-react';
import { Product } from '../types/store';
import { formatINR, getDiscountPercent } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  isSaved: boolean;
  isCompared?: boolean;
  showCompare?: boolean;
  onSelect: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
  onToggleSave: (productId: string) => void;
  onToggleCompare?: (productId: string) => void;
}

export function ProductCard({
  product,
  isSaved,
  isCompared = false,
  showCompare = false,
  onSelect,
  onQuickAdd,
  onToggleSave,
  onToggleCompare,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);
  const discount = getDiscountPercent(product.price, product.mrp);
  const defaultColor = product.colors[0];

  const handleQuickAdd = () => {
    if (!product.inStock) return;
    onQuickAdd(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-slate-200/90 bg-white transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-md hover:shadow-slate-900/6">
      {/* Studio Image Stage (~70% card focal area) */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EBEEF3]">
        <button
          type="button"
          onClick={() => onSelect(product.id)}
          aria-label={`View details for ${product.title}`}
          className="block h-full w-full cursor-pointer text-left"
        >
          <ProductVisual
            title={product.title}
            imageUrl={product.imageUrl}
            vectorKind={product.vectorKind}
            colorHex={defaultColor?.hex}
            accentHex={defaultColor?.accentHex}
            className="h-full w-full"
            imgClassName="group-hover:scale-[1.03]"
          />
        </button>

        {/* Discreet Save affordance */}
        <button
          type="button"
          onClick={() => onToggleSave(product.id)}
          aria-label={isSaved ? `Remove ${product.title} from saved items` : `Save ${product.title}`}
          aria-pressed={isSaved}
          className={`absolute right-3 top-3 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md bg-white/90 backdrop-blur-xs transition-colors duration-150 hover:bg-white ${
            isSaved ? 'text-[#FB641B]' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Heart className="h-4 w-4" strokeWidth={1.85} fill={isSaved ? 'currentColor' : 'none'} />
        </button>

        {/* Optional Compare toggle on full catalog grid */}
        {showCompare && onToggleCompare && (
          <button
            type="button"
            onClick={() => onToggleCompare(product.id)}
            aria-pressed={isCompared}
            className={`absolute bottom-3 left-3 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-opacity duration-150 ${
              isCompared
                ? 'bg-slate-900 text-white opacity-100'
                : 'bg-white/92 text-slate-700 opacity-0 hover:bg-white group-hover:opacity-100 focus-visible:opacity-100'
            }`}
          >
            {isCompared ? 'Comparing' : 'Compare'}
          </button>
        )}
      </div>

      {/* Uniform Metadata Body */}
      <div className="flex flex-1 flex-col p-4">
        <p className="truncate text-xs text-slate-500">
          <span className="font-medium text-slate-600">{product.brand}</span>
          {!product.inStock ? (
            <>
              <span aria-hidden="true"> · </span>
              <span className="text-red-700">Out of stock</span>
            </>
          ) : product.highlightNote ? (
            <>
              <span aria-hidden="true"> · </span>
              <span>{product.highlightNote}</span>
            </>
          ) : (
            <>
              <span aria-hidden="true"> · </span>
              <span>{product.subcategory}</span>
            </>
          )}
        </p>

        <h3 className="mt-1 text-base font-semibold leading-snug text-slate-900">
          <button
            type="button"
            onClick={() => onSelect(product.id)}
            className="block w-full cursor-pointer truncate text-left transition-colors hover:text-[#FB641B]"
          >
            {product.title}
          </button>
        </h3>

        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
          <Star className="h-3.5 w-3.5 text-amber-500 shrink-0" fill="currentColor" strokeWidth={0} />
          <span className="font-medium text-slate-800">{product.rating.toFixed(1)}</span>
          <span aria-hidden="true">·</span>
          <span>{product.reviewCount.toLocaleString('en-IN')} ratings</span>
        </div>

        {/* Aligned Pricing & Quick-Add Row */}
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-base font-bold text-slate-950">
                {formatINR(product.price)}
              </span>
              {discount > 0 && (
                <span className="text-xs text-slate-400 line-through">
                  {formatINR(product.mrp)}
                </span>
              )}
            </div>
            {discount > 0 && (
              <p className="text-xs font-medium tabular-nums text-[#0F7B43]">
                {discount}% off
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={handleQuickAdd}
            className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md px-3.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap ${
              !product.inStock
                ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                : justAdded
                  ? 'cursor-pointer bg-[#0F7B43] text-white'
                  : 'cursor-pointer border border-slate-300 bg-white text-slate-900 hover:border-[#FB641B] hover:bg-[#FFF4EE] hover:text-[#FB641B]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span>Added</span>
              </>
            ) : (
              <span>{product.inStock ? 'Add' : 'Unavailable'}</span>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
