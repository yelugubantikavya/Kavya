export type Department =
  | 'fashion'
  | 'mobiles'
  | 'electronics'
  | 'beauty'
  | 'toys'
  | 'appliances'
  | 'furniture'
  | 'books';

export type VectorProductKind =
  | 'watch'
  | 'shirt'
  | 'denim'
  | 'hoodie'
  | 'runner'
  | 'boot'
  | 'lamp'
  | 'kettle'
  | 'backpack'
  | 'smartphone'
  | 'tablet'
  | 'earbuds'
  | 'sunglasses'
  | 'serum'
  | 'cleanser'
  | 'blocks'
  | 'robotics'
  | 'purifier'
  | 'oven'
  | 'chair'
  | 'desk'
  | 'book';

export interface ProductColorOption {
  name: string;
  hex: string;
  accentHex?: string;
}

export interface ProductSizeOption {
  label: string;
  priceDelta: number;
  inStock: boolean;
}

export interface ProductSpec {
  label: string;
  value: string;
  mono?: boolean;
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
  verified: boolean;
}

export interface Product {
  id: string;
  sku: string;
  title: string;
  brand: string;
  department: Department;
  subcategory: string;
  occasion?: 'Everyday Casual' | 'Smart Office' | 'Active & Travel';
  fitNote?: string;
  collectionMeta?: string; // e.g. Skin Type for Beauty, Age Group for Toys, Energy Rating for Appliances, Dimensions for Furniture, Author for Books
  exchangeMaxValue?: number;
  protectionPlan?: { label: string; price: number };
  price: number;
  mrp: number;
  rating: number;
  reviewCount: number;
  highlightNote?: string;
  featured: boolean;
  inStock: boolean;
  stockCount: number;
  codEligible: boolean;
  returnWindowDays: number;
  warranty: string;
  seller: string;
  sellerRating: number;
  imageUrl?: string;
  vectorKind?: VectorProductKind;
  shortDescription: string;
  highlights: string[];
  colors: ProductColorOption[];
  sizeLabel: string;
  hasSizeGuide?: 'clothing' | 'footwear';
  sizes: ProductSizeOption[];
  specs: ProductSpec[];
  offers: { text: string; code?: string }[];
  reviews: ProductReview[];
}

export interface CartItem {
  key: string;
  productId: string;
  title: string;
  brand: string;
  price: number;
  mrp: number;
  colorName: string;
  colorHex: string;
  sizeLabel: string;
  addonsLabel?: string;
  quantity: number;
  imageUrl?: string;
  vectorKind?: VectorProductKind;
  accentHex?: string;
  codEligible: boolean;
}

export interface DeliveryAddress {
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
}

export type PaymentMethod = 'upi' | 'card' | 'cod';

export type OrderStatus = 'preparing' | 'packed' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  placedAt: string;
  estimatedDelivery: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentSummary: string;
  address: DeliveryAddress;
  items: CartItem[];
  mrpTotal: number;
  productDiscount: number;
  couponCode?: string;
  couponDiscount: number;
  deliveryFee: number;
  total: number;
}

export type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'rating_desc' | 'discount_desc';

export interface FilterState {
  department: Department | 'all';
  subcategories: string[];
  brands: string[];
  sizes: string[];
  occasions: string[];
  collectionAttrs: string[];
  maxPrice: number;
  minRating: number;
  inStockOnly: boolean;
  codOnly: boolean;
  query: string;
  sort: SortOption;
}

export type AppView =
  | { name: 'home' }
  | { name: 'catalog' }
  | { name: 'product'; productId: string }
  | { name: 'orders'; tab: 'orders' | 'saved' };

export type InfoModalTopic = 'returns' | 'shipping' | 'help' | 'about' | null;
