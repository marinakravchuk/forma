import type {
  CartLine, CheckoutInput, Order, OrderStatus, Product, ProductDraft, ProductUpdate,
  RegisterInput, Role, StoreSnapshot, User,
} from './types.ts';

export type ApiCommands = {
  '/api/users': { input: RegisterInput; output: User };
  '/api/session/login': { input: Pick<RegisterInput, 'email' | 'password'>; output: User };
  '/api/session/demo': { input: { role: Role; sellerId: string }; output: User };
  '/api/session/logout': { input: Record<string, never>; output: void };
  '/api/cart/items': { input: { productId: string; variantId: string; quantity: number }; output: CartLine[] };
  '/api/cart/quantity': { input: { lineId: string; quantity: number }; output: CartLine[] };
  '/api/orders': { input: CheckoutInput; output: Order };
  '/api/wishlist': { input: { productId: string }; output: string[] };
  '/api/products/save': { input: ProductDraft | ProductUpdate; output: Product };
  '/api/products/archive': { input: { productId: string }; output: Product };
  '/api/orders/status': { input: { orderId: string; status: OrderStatus }; output: Order };
  '/api/reset': { input: Record<string, never>; output: void };
};

export type ApiResult<T> = { data: T; state: StoreSnapshot };
