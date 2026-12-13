import { ApiRoutes } from '../config/apiRoutes';
import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { CheckoutState, RegistrationData, ProductSetupData, ApiReply, ApiError, ApiRequestOptions } from '../models/api';
import userDefaults from '../data/users.data.json' with { type: 'json' };
import { CATEGORIES } from '../../../shared/types';
import type { ApiCommands, ApiResult } from '../../../shared/api';
import type { CartLine, Order, RegisterInput, StoreSnapshot, User, Product, ProductUpdate } from '../../../shared/types';

export type { ApiReply, ApiError } from '../models/api';

const { buyer: buyerDefaults, seller: sellerDefaults } = userDefaults;

export class FormaApi {
  constructor(private readonly request: APIRequestContext) {}

  private async read<T>(response: APIResponse, wrapped: boolean): Promise<ApiReply<T>> {
    const body: unknown = response.status() === 204 ? null : await response.json();
    const metadata = { status: response.status(), headers: response.headers(), body };
    if (!response.ok()) return { ...metadata, ok: false, data: null, error: body as ApiError };
    if (wrapped && (!body || typeof body !== 'object' || !('data' in body))) {
      throw new Error(`FORMA API ${metadata.status} ${response.url()}: response is missing data.`);
    }
    const data = wrapped ? (body as ApiResult<T>).data : body as T;
    return { ...metadata, ok: true, data, error: null };
  }

  private requireSuccess<T>(reply: ApiReply<T>): T {
    if (!reply.ok) throw new Error(`FORMA API ${reply.status}: ${JSON.stringify(reply.error)}`);
    return reply.data;
  }

  private async post<K extends keyof ApiCommands>(path: K, input: unknown): Promise<ApiReply<ApiCommands[K]['output']>> {
    return this.read(await this.request.post(path, { data: input }), true);
  }

  createOrder(input: unknown): Promise<ApiReply<Order>> { return this.post(ApiRoutes.orders, input); }

  async createOrderRaw(body: string, headers: Record<string, string>): Promise<ApiReply<Order>> {
    return this.read(await this.request.post(ApiRoutes.orders, { data: Buffer.from(body), headers }), true);
  }

  async getOrders(options?: ApiRequestOptions): Promise<ApiReply<Order[]>> {
    return this.read(await this.request.get(ApiRoutes.orders, options), false);
  }

  async getProducts(): Promise<ApiReply<Product[]>> {
    return this.read(await this.request.get(ApiRoutes.products), false);
  }

  async products(): Promise<Product[]> {
    return this.requireSuccess(await this.getProducts());
  }

  async getCart(): Promise<ApiReply<CartLine[]>> {
    return this.read(await this.request.get(ApiRoutes.cart), false);
  }

  async getState(): Promise<ApiReply<StoreSnapshot>> {
    return this.read(await this.request.get(ApiRoutes.state), false);
  }

  createUser(input: unknown): Promise<ApiReply<User>> { return this.post(ApiRoutes.users, input); }
  signIn(input: unknown): Promise<ApiReply<User>> { return this.post(ApiRoutes.login, input); }
  signOut(input: Record<string, never>): Promise<ApiReply<void>> { return this.post(ApiRoutes.logout, input); }
  addCartItem(input: unknown): Promise<ApiReply<CartLine[]>> { return this.post(ApiRoutes.cartItems, input); }

  saveProduct(input: unknown) { return this.post(ApiRoutes.saveProduct, input); }
  archiveProduct(input: unknown) { return this.post(ApiRoutes.archiveProduct, input); }
  changeCartQuantity(input: unknown) { return this.post(ApiRoutes.cartQuantity, input); }
  toggleWishlist(input: unknown) { return this.post(ApiRoutes.wishlist, input); }
  changeOrderStatus(input: unknown) { return this.post(ApiRoutes.orderStatus, input); }
  resetWorkspace(input: Record<string, never>) { return this.post(ApiRoutes.reset, input); }

  private async command<K extends keyof ApiCommands>(path: K, input: ApiCommands[K]['input']): Promise<ApiCommands[K]['output']> {
    return this.requireSuccess(await this.post(path, input));
  }

  registerBuyer(email: string) { return this.register({ ...buyerDefaults, email }); }
  registerSeller(email: string) { return this.register({ ...sellerDefaults, email }); }
  loginBuyer(email: string) { return this.login({ email, password: buyerDefaults.password }); }
  loginSeller(email: string) { return this.login({ email, password: sellerDefaults.password }); }

  async register(input: RegistrationData): Promise<User> {
    const { role } = input;
    if (role !== 'buyer' && role !== 'seller') throw new Error('Registration data contains an unsupported role.');
    return this.requireSuccess(await this.createUser({ ...input, role }));
  }

  createProduct(input: ProductSetupData) {
    const category = CATEGORIES.find(category => category === input.category);
    if (!category) throw new Error('Product setup data contains an unsupported category.');
    return this.command(ApiRoutes.saveProduct, { ...input, category });
  }

  updateProduct(input: ProductUpdate) {
    return this.command(ApiRoutes.saveProduct, input);
  }

  async login(input: Pick<RegisterInput, 'email' | 'password'>): Promise<User> {
    return this.requireSuccess(await this.signIn(input));
  }

  async addToCart(input: ApiCommands['/api/cart/items']['input']): Promise<CartLine[]> {
    return this.requireSuccess(await this.addCartItem(input));
  }

  async state(): Promise<StoreSnapshot> { return this.requireSuccess(await this.getState()); }

  async checkoutState(): Promise<CheckoutState> {
    const { orders, carts, products } = await this.state();
    return { orders, carts, products };
  }

  async cookieHeader(): Promise<string> {
    const { cookies } = await this.request.storageState();
    return cookies.map(cookie => `${cookie.name}=${cookie.value}`).join('; ');
  }

  async deleteSession(): Promise<void> {
    const response = await this.request.delete(ApiRoutes.session);
    if (response.status() !== 204) throw new Error(`Session cleanup failed: ${response.status()} ${await response.text()}`);
  }
}
