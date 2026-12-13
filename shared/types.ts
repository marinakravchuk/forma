export const CATEGORIES = ['T-shirts', 'Shirts', 'Trousers', 'Outerwear'] as const;
export const ORDER_STATUSES = ['new', 'processing', 'shipped', 'delivered', 'cancelled'] as const;

export type Category = typeof CATEGORIES[number];
export type Role = 'buyer' | 'seller';
export type Delivery = 'standard' | 'pickup';
export type OrderStatus = typeof ORDER_STATUSES[number];
export type StatsPeriod = 'week' | 'month' | 'quarter' | 'all';
export type Period = StatsPeriod;
export type PaymentStatus = 'paid' | 'partially_refunded' | 'refunded';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  sellerId: string | null;
  createdAt: string;
  isDemo: boolean;
}

export interface StoredUser extends User {
  passwordSalt: string;
  passwordHash: string;
}

export interface Seller {
  id: string;
  name: string;
  ownerId: string;
  city: string;
  description: string;
  initials: string;
  color: string;
  isDemo: boolean;
}

export interface Variant {
  id: string;
  size: string;
  color: string;
  colorHex: string;
  stock: number;
}

export type ProductVariant = Variant;
export type VariantDraft = Omit<Variant, 'id'> & { id?: string };

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  sellerId: string;
  imageKey: string;
  badge?: string;
  active: boolean;
  createdAt: string;
  isDemo: boolean;
  variants: Variant[];
}

export interface ProductDraft {
  id?: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  imageKey: string;
  variants: VariantDraft[];
  badge?: string;
  active?: boolean;
}

export type ProductUpdate = { id: string } & Partial<Omit<ProductDraft, 'id'>>;

export interface StoredCartLine {
  lineId: string;
  productId: string;
  variantId: string;
  quantity: number;
}

export interface CartLine {
  lineId: string;
  product: Product;
  variant: Variant;
  quantity: number;
}

export interface CartTotals {
  subtotal: number;
  shippingCost: number;
  total: number;
  itemsCount: number;
}

export interface OrderItem {
  productId: string;
  variantId: string;
  name: string;
  price: number;
  quantity: number;
  sellerId: string;
  imageKey: string;
  size: string;
  color: string;
}

export interface ShippingAddress {
  name: string;
  address: string;
  city: string;
  postalCode: string;
}

export interface Order {
  id: string;
  number: string;
  userId: string;
  createdAt: string;
  customer: { name: string; email: string };
  shipping: ShippingAddress;
  delivery: Delivery;
  payment: string;
  paymentStatus: PaymentStatus;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  status: OrderStatus;
  sellerStatuses: Record<string, OrderStatus>;
  refundAmount: number;
  isDemo: boolean;
  sellerSubtotal?: number;
}

export type SellerOrder = Order;

export interface RevenuePoint {
  date: string;
  label: string;
  revenue: number;
  orders: number;
}

export interface TopProduct {
  id: string;
  name: string;
  imageKey: string;
  units: number;
  revenue: number;
}

export interface SellerStats {
  period: StatsPeriod;
  days: number;
  revenue: number;
  ordersCount: number;
  productsCount: number;
  soldUnits: number;
  averageOrder: number;
  customersCount: number;
  revenueChange: number | null;
  ordersChange: number | null;
  chart: RevenuePoint[];
  topProducts: TopProduct[];
  lowStock: Array<Product & { stock: number }>;
  statusCounts: Record<OrderStatus, number>;
  orders: number;
  products: number;
  units: number;
  series: Array<RevenuePoint & { value: number }>;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: Role;
  shopName?: string;
  city?: string;
}

export interface CheckoutInput {
  name: string;
  address?: string;
  city?: string;
  postalCode?: string;
  delivery?: Delivery;
  payment?: string;
}

export interface ProductFilters {
  query?: string;
  category?: Category | string;
  sellerId?: string;
  sort?: string;
  favorites?: boolean;
}

export interface StoreState {
  version: number;
  seededAt: string;
  currentUserId: string | null;
  users: StoredUser[];
  sellers: Seller[];
  products: Product[];
  orders: Order[];
  carts: Record<string, StoredCartLine[]>;
  wishlists: Record<string, string[]>;
}

export interface StoreSnapshot extends Omit<StoreState, 'users'> {
  users: User[];
}
