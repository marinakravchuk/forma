import { createSeed, STORAGE_KEY, STORE_VERSION } from './seed.ts';
import { CATEGORIES, ORDER_STATUSES } from './types.ts';
import type {
  CartLine, CartTotals, CheckoutInput, Order, OrderItem, OrderStatus, Product,
  ProductDraft, ProductFilters, ProductUpdate, RegisterInput, RevenuePoint,
  Role, Seller, SellerStats, StatsPeriod, StoreSnapshot, StoreState,
  StoredUser, TopProduct, User, Variant,
} from './types.ts';

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const text = (value: unknown, limit = 500): string => String(value ?? '').trim().slice(0, limit);
const now = (): string => new Date().toISOString();
function sha256(value: string): string {
  const bytes = new TextEncoder().encode(value);
  const constants = [
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2,
  ];
  const hash = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const length = Math.ceil((bytes.length + 9) / 64) * 64;
  const data = new Uint8Array(length);
  data.set(bytes); data[bytes.length] = 0x80;
  const view = new DataView(data.buffer);
  view.setUint32(length - 8, Math.floor(bytes.length / 0x20000000));
  view.setUint32(length - 4, (bytes.length * 8) >>> 0);
  const rotr = (x: number, n: number): number => (x >>> n) | (x << (32 - n));
  for (let offset = 0; offset < length; offset += 64) {
    const words = new Uint32Array(64);
    for (let i = 0; i < 16; i++) words[i] = view.getUint32(offset + i * 4);
    for (let i = 16; i < 64; i++) {
      const x = words[i - 15], y = words[i - 2];
      const s0 = rotr(x, 7) ^ rotr(x, 18) ^ (x >>> 3);
      const s1 = rotr(y, 17) ^ rotr(y, 19) ^ (y >>> 10);
      words[i] = (words[i - 16] + s0 + words[i - 7] + s1) >>> 0;
    }
    let [a,b,c,d,e,f,g,h] = hash;
    for (let i = 0; i < 64; i++) {
      const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const choice = (e & f) ^ (~e & g);
      const t1 = (h + s1 + choice + constants[i] + words[i]) >>> 0;
      const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const majority = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (s0 + majority) >>> 0;
      h=g; g=f; f=e; e=(d+t1)>>>0; d=c; c=b; b=a; a=(t1+t2)>>>0;
    }
    [a,b,c,d,e,f,g,h].forEach((number, i) => { hash[i] = (hash[i] + number) >>> 0; });
  }
  return hash.map(number => number.toString(16).padStart(8, '0')).join('');
}

export type MarketOptions = {
  storage?: { getItem(key: string): string | null; setItem(key: string, value: string): void };
  digest?: (password: string, salt: string) => string;
};

export function createMarket(options: MarketOptions = {}) {
  const listeners = new Set<() => void>();
  let revision = 0;
  let storageMode: 'local' | 'memory' = options.storage ? 'local' : 'memory';
  const digest = options.digest ?? ((password: string, salt: string): string => sha256('forma-react-local:' + salt + ':' + password));
  function id(prefix: string): string {
    let suffix: string;
    try { suffix = globalThis.crypto.randomUUID().replace(/-/g, '').slice(0, 16); }
    catch { suffix = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
    return prefix + '-' + suffix;
  }

  function isState(value: unknown): value is StoreState {
    if (!value || typeof value !== 'object') return false;
    const candidate = value as Partial<StoreState>;
    return candidate.version === STORE_VERSION && Array.isArray(candidate.users) &&
      Array.isArray(candidate.sellers) && Array.isArray(candidate.products) && Array.isArray(candidate.orders) &&
      candidate.products.every(product => Array.isArray(product.variants)) &&
      !!candidate.carts && typeof candidate.carts === 'object' && !!candidate.wishlists && typeof candidate.wishlists === 'object';
  }

  function readState(): StoreState {
    try {
      const raw = options.storage?.getItem(STORAGE_KEY);
      if (raw) { const parsed: unknown = JSON.parse(raw); if (isState(parsed)) return parsed; }
    } catch { storageMode = 'memory'; }
    return createSeed(digest);
  }

  let state: Omit<StoreState, 'users'> & { users: Array<User & Partial<Pick<StoredUser, 'passwordSalt' | 'passwordHash'>>> } = readState();

  function notify(): void {
    revision++;
    listeners.forEach(listener => listener());
  }

  function persist(): void {
    try { options.storage?.setItem(STORAGE_KEY, JSON.stringify(state)); storageMode = options.storage ? 'local' : 'memory'; }
    catch { storageMode = 'memory'; }
    notify();
  }

  function publicUser(user: User): User {
    return { id:user.id, name:user.name, email:user.email, role:user.role, sellerId:user.sellerId, createdAt:user.createdAt, isDemo:user.isDemo };
  }

  function currentUser(): User | null {
    const user = state.users.find(item => item.id === state.currentUserId);
    return user ? publicUser(user) : null;
  }

  function ownerKey(): string { return currentUser()?.id || 'guest'; }
  function getProduct(productId: string): Product | undefined { return state.products.find(product => product.id === productId); }
  function getVariant(product: Product | undefined, variantId: string): Variant | undefined { return product?.variants.find(variant => variant.id === variantId); }
  function requireUser(): User {
    const user = currentUser();
    if (!user) throw new Error('Sign in to continue.');
    return user;
  }
  function requireSeller(sellerId?: string): string {
    const user = requireUser();
    if (user.role !== 'seller' || !user.sellerId) throw new Error('Open the seller dashboard to use this feature.');
    if (sellerId && sellerId !== user.sellerId) throw new Error('You can only manage your own shop.');
    return user.sellerId;
  }
  function safeInt(value: number, message: string, minimum = 0): number {
    if (!Number.isSafeInteger(value) || value < minimum) throw new Error(message);
    return value;
  }
  function lineId(productId: string, variantId: string): string { return `${productId}:${variantId}`; }
  function mergeGuest(userId: string): void {
    const own = state.carts[userId] || [];
    for (const guest of state.carts.guest || []) {
      const product = getProduct(guest.productId), variant = getVariant(product, guest.variantId);
      if (!product?.active || !variant || variant.stock < 1) continue;
      const existing = own.find(item => item.lineId === guest.lineId);
      if (existing) existing.quantity = Math.min(variant.stock, existing.quantity + guest.quantity);
      else own.push({ ...guest, quantity: Math.min(variant.stock, guest.quantity) });
    }
    state.carts[userId] = own;
    state.carts.guest = [];
    state.wishlists[userId] = [...new Set([...(state.wishlists[userId] || []), ...(state.wishlists.guest || [])])];
    state.wishlists.guest = [];
  }

  function cart(): CartLine[] {
    return (state.carts[ownerKey()] || []).flatMap(item => {
      const product = getProduct(item.productId), variant = getVariant(product, item.variantId);
      return product && variant ? [{ lineId: item.lineId, product: clone(product), variant: clone(variant), quantity: item.quantity }] : [];
    });
  }

  function cartTotals(delivery: 'standard' | 'pickup' = 'standard'): CartTotals {
    const entries = cart();
    const subtotal = entries.reduce((total, entry) => total + entry.product.price * entry.quantity, 0);
    const shippingCost = !entries.length || delivery === 'pickup' || subtotal >= 12000 ? 0 : 590;
    return { subtotal, shippingCost, total: subtotal + shippingCost, itemsCount: entries.reduce((total, entry) => total + entry.quantity, 0) };
  }

  const newestFirst = (a: { createdAt: string }, b: { createdAt: string }): number => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  const orderSubtotal = (items: OrderItem[]): number => items.reduce((total, item) => total + item.price * item.quantity, 0);

  function overallStatus(order: Order): OrderStatus {
    const statuses = Object.values(order.sellerStatuses);
    if (statuses.every(status => status === 'cancelled')) return 'cancelled';
    const active = statuses.filter(status => status !== 'cancelled');
    if (active.every(status => status === 'delivered')) return 'delivered';
    if (active.some(status => status === 'shipped' || status === 'delivered')) return 'shipped';
    if (active.some(status => status === 'processing')) return 'processing';
    return 'new';
  }

  function sellerOrders(sellerId?: string): Order[] {
    const own = requireSeller(sellerId);
    return state.orders.filter(order => order.items.some(item => item.sellerId === own)).sort(newestFirst).map(order => {
      const result = clone(order);
      result.items = result.items.filter(item => item.sellerId === own);
      result.subtotal = orderSubtotal(result.items); result.total = result.subtotal;
      result.sellerSubtotal = result.subtotal; result.shippingCost = 0;
      result.status = result.sellerStatuses[own] || result.status;
      result.sellerStatuses = { [own]: result.status };
      result.paymentStatus = result.status === 'cancelled' ? 'refunded' : 'paid';
      result.refundAmount = result.status === 'cancelled' ? result.subtotal : 0;
      return result;
    });
  }

  function sellerStats(sellerId?: string, period: StatsPeriod = 'month'): SellerStats {
    const own = requireSeller(sellerId);
    const periods: Record<StatsPeriod, number> = { week:7, month:30, quarter:90, all:365 };
    const days = periods[period] || 30, end = new Date();
    const start = new Date(end); start.setHours(0,0,0,0); start.setDate(start.getDate() - days + 1);
    const previousStart = new Date(start); previousStart.setDate(previousStart.getDate() - days);
    const allOrders = sellerOrders(own);
    const selected = allOrders.filter(order => new Date(order.createdAt) >= start && new Date(order.createdAt) <= end);
    const active = selected.filter(order => order.status !== 'cancelled');
    const previous = allOrders.filter(order => new Date(order.createdAt) >= previousStart && new Date(order.createdAt) < start && order.status !== 'cancelled');
    const revenue = active.reduce((total, order) => total + order.total, 0);
    const previousRevenue = previous.reduce((total, order) => total + order.total, 0);
    const soldUnits = active.reduce((total, order) => total + order.items.reduce((units, item) => units + item.quantity, 0), 0);
    const products = state.products.filter(product => product.sellerId === own && product.active);
    const totalsByProduct = new Map<string, TopProduct>();
    active.forEach(order => order.items.forEach(item => {
      const itemTotal = totalsByProduct.get(item.productId) || { id:item.productId, name:item.name, imageKey:item.imageKey, units:0, revenue:0 };
      itemTotal.units += item.quantity; itemTotal.revenue += item.price * item.quantity;
      totalsByProduct.set(item.productId, itemTotal);
    }));
    const chart: RevenuePoint[] = Array.from({ length: days }, (_, offset) => {
      const day = new Date(start); day.setDate(day.getDate() + offset);
      const nextDay = new Date(day); nextDay.setDate(nextDay.getDate() + 1);
      const dayOrders = active.filter(order => new Date(order.createdAt) >= day && new Date(order.createdAt) < nextDay);
      return { date:day.toISOString(), label:day.toLocaleDateString('en-GB', { day:'numeric', month:'short' }), revenue:dayOrders.reduce((total, order) => total + order.total, 0), orders:dayOrders.length };
    });
    const change = (current: number, before: number): number | null => before ? Math.round((current - before) / before * 100) : null;
    const statusCounts: Record<OrderStatus, number> = { new:0, processing:0, shipped:0, delivered:0, cancelled:0 };
    selected.forEach(order => { statusCounts[order.status]++; });
    return {
      period, days, revenue, ordersCount:active.length, productsCount:products.length, soldUnits,
      averageOrder:active.length ? Math.round(revenue / active.length) : 0,
      customersCount:new Set(active.map(order => order.userId)).size,
      revenueChange:change(revenue, previousRevenue), ordersChange:change(active.length, previous.length),
      chart, topProducts:[...totalsByProduct.values()].sort((a,b) => b.revenue - a.revenue),
      lowStock:products.map(product => ({ ...clone(product), stock:product.variants.reduce((total, variant) => total + variant.stock, 0) })).filter(product => product.stock <= 5).sort((a,b) => a.stock - b.stock),
      statusCounts, orders:active.length, products:products.length, units:soldUnits,
      series:chart.map(point => ({ ...point, value:point.revenue })),
    };
  }

  const store = {
    version: STORE_VERSION,
    currency: 'EUR' as const,
    categories: [...CATEGORIES],
    statuses: [...ORDER_STATUSES],
    get storageMode(): 'local' | 'memory' { return storageMode; },
    getRevision(): number { return revision; },
    subscribe(listener: () => void): () => void { listeners.add(listener); return () => { listeners.delete(listener); }; },
    snapshot(): StoreSnapshot { return { ...clone(state), users:state.users.map(publicUser) }; },
    hydrate(snapshot: StoreSnapshot): void { state = clone(snapshot); notify(); },
    currentUser,
    async register(input: RegisterInput): Promise<User> {
      const name = text(input.name,80), email = text(input.email,160).toLowerCase();
      const password = input.password || '', role = input.role || 'buyer';
      if (name.length < 2) throw new Error('Enter a name with at least 2 characters.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Check your email address.');
      if (state.users.some(user => user.email === email)) throw new Error('An account with this email already exists. Try signing in.');
      if (password.length < 8) throw new Error('Use at least 8 characters for your password.');
      if (role !== 'buyer' && role !== 'seller') throw new Error('Choose buyer or seller.');
      const shopName = text(input.shopName,80);
      if (role === 'seller' && shopName.length < 2) throw new Error('Enter a shop name.');
      const userId = id('user'), sellerId = role === 'seller' ? id('seller') : null, salt = id('salt');
      const user: StoredUser = { id:userId, name, email, role, sellerId, createdAt:now(), isDemo:false, passwordSalt:salt, passwordHash:digest(password,salt) };
      state.users.push(user);
      if (sellerId) state.sellers.push({ id:sellerId, name:shopName, ownerId:userId, city:text(input.city || 'Independent brand',80), description:'Discover our latest collection of everyday pieces.', initials:shopName.split(/\s+/).slice(0,2).map(word => word[0]).join('').toUpperCase(), color:'#D5D5C9', isDemo:false });
      mergeGuest(userId); state.currentUserId = userId; persist();
      return publicUser(user);
    },
    async login(email: string, password: string): Promise<User> {
      const normalizedEmail = text(email,160).toLowerCase();
      const user = state.users.find(item => item.email === normalizedEmail);
      if (!user?.passwordSalt || !user.passwordHash || digest(password || '',user.passwordSalt) !== user.passwordHash) throw new Error('Incorrect email or password.');
      mergeGuest(user.id); state.currentUserId = user.id; persist();
      return publicUser(user);
    },
    demoLogin(role: Role = 'buyer', sellerId = 's1'): User {
      const user = role === 'seller' ? state.users.find(item => item.isDemo && item.role === 'seller' && item.sellerId === sellerId) : state.users.find(item => item.id === 'u-buyer');
      if (!user) throw new Error('Demo account not found.');
      mergeGuest(user.id); state.currentUserId = user.id; persist();
      return publicUser(user);
    },
    logout(): void { state.currentUserId = null; persist(); },
    products(options: ProductFilters = {}): Product[] {
      let result = state.products.filter(product => product.active);
      const query = text(options.query,200).toLocaleLowerCase('en');
      if (query) result = result.filter(product => (product.name + ' ' + product.description + ' ' + (state.sellers.find(seller => seller.id === product.sellerId)?.name || '')).toLocaleLowerCase('en').includes(query));
      if (options.category && !['All','all','All categories'].includes(options.category)) result = result.filter(product => product.category === options.category);
      if (options.sellerId) result = result.filter(product => product.sellerId === options.sellerId);
      if (options.favorites) { const ids = state.wishlists[ownerKey()] || []; result = result.filter(product => ids.includes(product.id)); }
      if (['price-asc','priceAsc','price_asc','cheap'].includes(options.sort || '')) result.sort((a,b) => a.price - b.price);
      else if (['price-desc','priceDesc','price_desc','expensive'].includes(options.sort || '')) result.sort((a,b) => b.price - a.price);
      else if (['new','newest','recent'].includes(options.sort || '')) result.sort(newestFirst);
      else if (options.sort === 'name') result.sort((a,b) => a.name.localeCompare(b.name,'en'));
      return clone(result);
    },
    product(productId: string): Product | null { const product = getProduct(productId); return product ? clone(product) : null; },
    sellers(): Seller[] { return clone(state.sellers); },
    seller(sellerId?: string): Seller | null {
      const selected = sellerId || currentUser()?.sellerId;
      const seller = state.sellers.find(item => item.id === selected);
      return seller ? clone(seller) : null;
    },
    wishlistIds(): string[] { return [...(state.wishlists[ownerKey()] || [])]; },
    toggleWishlist(productId: string): string[] {
      if (!getProduct(productId)) throw new Error('Product not found.');
      const key = ownerKey(), ids = state.wishlists[key] || [];
      state.wishlists[key] = ids.includes(productId) ? ids.filter(item => item !== productId) : [...ids,productId];
      persist(); return [...state.wishlists[key]];
    },
    cart,
    cartTotals,
    cartSummary: cartTotals,
    addToCart(productId: string, variantId: string, quantity = 1): CartLine[] {
      const qty = safeInt(quantity,'Enter a whole number.',1);
      const product = getProduct(productId), variant = getVariant(product,variantId);
      if (!product?.active || !variant || variant.stock < 1) throw new Error('This size and colour are unavailable.');
      const key = ownerKey(), entries = state.carts[key] || [], selectedLineId = lineId(productId,variantId);
      const existing = entries.find(item => item.lineId === selectedLineId);
      if ((existing?.quantity || 0) + qty > variant.stock) throw new Error('Remaining stock for this size and colour: ' + variant.stock + ' pcs.');
      if (existing) existing.quantity += qty;
      else entries.push({ lineId:selectedLineId, productId, variantId, quantity:qty });
      state.carts[key] = entries; persist(); return cart();
    },
    setCartQty(selectedLineId: string, quantity: number): CartLine[] {
      const qty = safeInt(quantity,'Enter a whole number.');
      const key = ownerKey(), entries = state.carts[key] || [];
      if (qty === 0) { state.carts[key] = entries.filter(item => item.lineId !== selectedLineId); persist(); return cart(); }
      const existing = entries.find(item => item.lineId === selectedLineId);
      if (!existing) throw new Error('This item is no longer in your bag.');
      const product = getProduct(existing.productId), variant = getVariant(product,existing.variantId);
      if (qty >= existing.quantity && (!product?.active || !variant || qty > variant.stock)) throw new Error('Not enough stock in this size and colour.');
      existing.quantity = qty; persist(); return cart();
    },
    checkout(input: CheckoutInput): Order {
      const user = requireUser(), entries = cart();
      if (!entries.length) throw new Error('Add items to your bag first.');
      const name = text(input.name,100), address = text(input.address,200), city = text(input.city,100), postalCode = text(input.postalCode,20);
      const delivery = input.delivery || 'standard';
      if (delivery !== 'standard' && delivery !== 'pickup') throw new Error('Choose a delivery method.');
      if (name.length < 2) throw new Error('Enter the recipient’s name.');
      if (delivery === 'standard' && (!address || !city || !postalCode)) throw new Error('Enter the address, city and postcode.');
      entries.forEach(({ product,variant,quantity }) => {
        if (!product.active || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > variant.stock) throw new Error(`Product «${product.name}», ${variant.size}, ${variant.color}: stock has changed. Check your bag.`);
      });
      const items: OrderItem[] = entries.map(({ product,variant,quantity }) => ({ productId:product.id, variantId:variant.id, name:product.name, price:product.price, quantity, sellerId:product.sellerId, imageKey:product.imageKey, size:variant.size, color:variant.color }));
      const totals = cartTotals(delivery);
      const nextNumber = state.orders.reduce((largest,order) => Math.max(largest,parseInt(order.number.replace(/\D/g,'') || '1041',10)),1041) + 1;
      const order: Order = { id:id('order'), number:'FM-' + nextNumber, userId:user.id, createdAt:now(), customer:{ name,email:user.email }, shipping:{ name,address,city,postalCode },
        delivery, payment:input.payment || 'card', paymentStatus:'paid', items, subtotal:totals.subtotal, shippingCost:totals.shippingCost, total:totals.total,
        status:'new', sellerStatuses:Object.fromEntries(items.map(item => [item.sellerId,'new' as OrderStatus])), refundAmount:0, isDemo:true };
      entries.forEach(({ product,variant,quantity }) => { const inventory = getVariant(getProduct(product.id),variant.id); if (inventory) inventory.stock -= quantity; });
      state.orders.push(order); state.carts[ownerKey()] = []; persist();
      return clone(order);
    },
    userOrders(): Order[] { const user = currentUser(); return user ? clone(state.orders.filter(order => order.userId === user.id).sort(newestFirst)) : []; },
    sellerOrders,
    sellerStats,
    saveProduct(input: ProductDraft | ProductUpdate): Product {
      const own = requireSeller();
      const existing = input.id ? getProduct(input.id) : undefined;
      if (input.id && (!existing || existing.sellerId !== own)) throw new Error('You can only edit products in your shop.');
      const merged = { ...existing, ...input };
      const name = text(merged.name,80), description = text(merged.description,600);
      if (name.length < 3) throw new Error('Product names must contain at least 3 characters.');
      if (typeof merged.price !== 'number') throw new Error('Enter a price.');
      const price = safeInt(merged.price,'Enter a positive price in euro cents.',1);
      if (!merged.category || !CATEGORIES.includes(merged.category)) throw new Error('Choose a category.');
      if (!Array.isArray(merged.variants) || !merged.variants.length) throw new Error('Add at least one size and colour.');
      const productId = existing?.id || id('product');
      const combinations = new Set<string>(), variantIds = new Set<string>();
      const variants: Variant[] = merged.variants.map(item => {
        const size = text(item.size,20).toUpperCase(), color = text(item.color,40);
        if (!size || !color) throw new Error('Specify a size and colour for each variant.');
        const combination = size.toLocaleLowerCase('en') + ':' + color.toLocaleLowerCase('en');
        if (combinations.has(combination)) throw new Error('This size and colour already exist.');
        combinations.add(combination);
        const variantId = item.id || id('variant');
        if (variantIds.has(variantId)) throw new Error('Each variant needs a unique ID.');
        variantIds.add(variantId);
        const stock = safeInt(item.stock,'Stock must be a non-negative whole number.');
        const colorHex = /^#[0-9a-f]{6}$/i.test(item.colorHex) ? item.colorHex : '#D5D5C9';
        return { id:variantId, size, color, colorHex, stock };
      });
      const product: Product = { id:productId, name, description, price, category:merged.category, sellerId:own, imageKey:text(merged.imageKey || 'basic-tee',80), badge:text(merged.badge,30) || undefined,
        active:merged.active ?? true, createdAt:existing?.createdAt || now(), isDemo:existing?.isDemo ?? false, variants };
      if (existing) state.products[state.products.indexOf(existing)] = product;
      else state.products.push(product);
      Object.keys(state.carts).forEach(key => { state.carts[key] = state.carts[key].filter(line => line.productId !== productId || variantIds.has(line.variantId)); });
      persist(); return clone(product);
    },
    deleteProduct(productId: string): Product {
      const own = requireSeller(), product = getProduct(productId);
      if (!product || product.sellerId !== own) throw new Error('You can only archive your own products.');
      product.active = false; persist(); return clone(product);
    },
    updateOrderStatus(orderId: string, status: OrderStatus): Order {
      const own = requireSeller(), order = state.orders.find(item => item.id === orderId);
      if (!order || !order.items.some(item => item.sellerId === own)) throw new Error('Order not found in your shop.');
      const current = order.sellerStatuses[own];
      const transitions: Record<OrderStatus, OrderStatus[]> = { new:['processing','cancelled'], processing:['shipped','cancelled'], shipped:['delivered'], delivered:[], cancelled:[] };
      if (status === current) return sellerOrders(own).find(item => item.id === orderId)!;
      if (!transitions[current]?.includes(status)) throw new Error('This status change is unavailable.');
      if (status === 'cancelled') order.items.filter(item => item.sellerId === own).forEach(item => {
        const variant = getVariant(getProduct(item.productId),item.variantId);
        if (variant) variant.stock += item.quantity;
      });
      order.sellerStatuses[own] = status;
      order.status = overallStatus(order);
      order.refundAmount = orderSubtotal(order.items.filter(item => order.sellerStatuses[item.sellerId] === 'cancelled'));
      if (order.status === 'cancelled') order.refundAmount += order.shippingCost;
      order.paymentStatus = order.status === 'cancelled' ? 'refunded' : order.refundAmount ? 'partially_refunded' : 'paid';
      persist();
      return sellerOrders(own).find(item => item.id === orderId)!;
    },
    reset(): void { state = createSeed(digest); persist(); },
  };

  if (options.storage && typeof window !== 'undefined') {
    window.addEventListener('storage', event => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      try {
        if (!event.newValue) { state = createSeed(digest); notify(); return; }
        const next: unknown = JSON.parse(event.newValue);
        if (isState(next)) { state = next; notify(); }
      } catch {}
    });
  }

  try { options.storage?.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch { storageMode = 'memory'; }

  return store;
}
