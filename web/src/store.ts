import { createMarket } from '../../shared/market';
import type { ApiCommands, ApiResult } from '../../shared/api';
import type { RegisterInput, Role, CheckoutInput, ProductDraft, ProductUpdate, OrderStatus, StoreSnapshot } from './types';

const apiEnabled = import.meta.env.DEV || import.meta.env.VITE_FORMA_API === 'true';
let storage: Storage | undefined;
if (!apiEnabled) {
  try { storage = globalThis.localStorage; } catch {}
}
const market = createMarket({ storage });
let pending: Promise<unknown> = Promise.resolve();

async function apiRequest<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(path, {
    method: body === undefined ? 'GET' : 'POST',
    credentials: 'same-origin',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? 'Could not reach FORMA. Try again.');
  return result as T;
}

function command<K extends keyof ApiCommands>(path: K, input: ApiCommands[K]['input'], local: () => ApiCommands[K]['output'] | Promise<ApiCommands[K]['output']>): Promise<ApiCommands[K]['output']> {
  const operation = pending.then(async () => {
    if (!apiEnabled) return local();
    const result = await apiRequest<ApiResult<ApiCommands[K]['output']>>(path, input);
    market.hydrate(result.state);
    return result.data;
  });
  pending = operation.catch(() => undefined);
  return operation;
}

export async function initializeStore(): Promise<void> {
  if (apiEnabled) market.hydrate(await apiRequest<StoreSnapshot>('/api/state'));
}

export const store = {
  ...market,
  get storageMode(): 'api' | 'local' | 'memory' { return apiEnabled ? 'api' : market.storageMode; },
  register: (input: RegisterInput) => command('/api/users', input, () => market.register(input)),
  login: (email: string, password: string) => command('/api/session/login', { email, password }, () => market.login(email, password)),
  demoLogin: (role: Role = 'buyer', sellerId = 's1') => command('/api/session/demo', { role, sellerId }, () => market.demoLogin(role, sellerId)),
  logout: () => command('/api/session/logout', {}, () => market.logout()),
  toggleWishlist: (productId: string) => command('/api/wishlist', { productId }, () => market.toggleWishlist(productId)),
  addToCart: (productId: string, variantId: string, quantity = 1) => command('/api/cart/items', { productId, variantId, quantity }, () => market.addToCart(productId, variantId, quantity)),
  setCartQty: (lineId: string, quantity: number) => command('/api/cart/quantity', { lineId, quantity }, () => market.setCartQty(lineId, quantity)),
  checkout: (input: CheckoutInput) => command('/api/orders', input, () => market.checkout(input)),
  saveProduct: (input: ProductDraft | ProductUpdate) => command('/api/products/save', input, () => market.saveProduct(input)),
  deleteProduct: (productId: string) => command('/api/products/archive', { productId }, () => market.deleteProduct(productId)),
  updateOrderStatus: (orderId: string, status: OrderStatus) => command('/api/orders/status', { orderId, status }, () => market.updateOrderStatus(orderId, status)),
  reset: () => command('/api/reset', {}, () => market.reset()),
};

export default store;
