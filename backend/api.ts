import { randomUUID, scryptSync } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createMarket } from '../shared/market.ts';
import { ORDER_STATUSES } from '../shared/types.ts';
import type { OrderStatus, ProductDraft, ProductUpdate } from '../shared/types.ts';

class HttpError extends Error {
  readonly status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}

type Body = Record<string, unknown>;
type Market = ReturnType<typeof createMarket>;
type Session = { market: Market; touched: number };
const cookieName = 'forma_session';
const lifetime = 8 * 60 * 60 * 1000;

function send(response: ServerResponse, status: number, body?: unknown): void {
  response.statusCode = status;
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.end(body === undefined ? undefined : JSON.stringify(body));
}

function string(body: Body, key: string, optional = false): string {
  const value = body[key];
  if (optional && value === undefined) return '';
  if (typeof value !== 'string' || value.length > 2000) throw new HttpError(400, `Invalid ${key}.`);
  return value;
}

function integer(body: Body, key: string): number {
  const value = body[key];
  if (typeof value !== 'number' || !Number.isSafeInteger(value)) throw new HttpError(400, `Invalid ${key}.`);
  return value;
}

function role(body: Body): 'buyer' | 'seller' {
  if (body.role !== 'buyer' && body.role !== 'seller') throw new HttpError(400, 'Choose buyer or seller.');
  return body.role;
}

function productInput(body: Body): ProductDraft | ProductUpdate {
  const result: Body = {};
  for (const key of ['id', 'name', 'description', 'category', 'imageKey', 'badge']) {
    if (body[key] !== undefined) result[key] = string(body, key);
  }
  if (body.price !== undefined) result.price = integer(body, 'price');
  if (body.active !== undefined) {
    if (typeof body.active !== 'boolean') throw new HttpError(400, 'Invalid active flag.');
    result.active = body.active;
  }
  if (body.variants !== undefined) {
    if (!Array.isArray(body.variants) || body.variants.length > 100) throw new HttpError(400, 'Invalid variants.');
    result.variants = body.variants.map(value => {
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw new HttpError(400, 'Invalid variant.');
      const variant = value as Body;
      return {
        id: string(variant, 'id', true), size: string(variant, 'size'), color: string(variant, 'color'),
        colorHex: string(variant, 'colorHex'), stock: integer(variant, 'stock'),
      };
    });
  }
  return result as ProductDraft | ProductUpdate;
}

async function readBody(request: IncomingMessage): Promise<Body> {
  if (!request.headers['content-type']?.startsWith('application/json')) throw new HttpError(415, 'Use application/json.');
  const chunks: Buffer[] = [];
  let length = 0;
  for await (const chunk of request) {
    const bytes = Buffer.from(chunk);
    length += bytes.length;
    if (length > 65536) throw new HttpError(413, 'Request body is too large.');
    chunks.push(bytes);
  }
  let parsed: unknown;
  try { parsed = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new HttpError(400, 'Invalid JSON.'); }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new HttpError(400, 'Expected a JSON object.');
  return parsed as Body;
}

async function mutate(market: Market, path: string, body: Body): Promise<unknown> {
  switch (path) {
    case '/api/users':
      return market.register({ name: string(body, 'name'), email: string(body, 'email'), password: string(body, 'password'), role: role(body), shopName: string(body, 'shopName', true), city: string(body, 'city', true) });
    case '/api/session/login':
      try { return await market.login(string(body, 'email'), string(body, 'password')); }
      catch { throw new HttpError(401, 'Incorrect email or password.'); }
    case '/api/session/demo': return market.demoLogin(role(body), string(body, 'sellerId'));
    case '/api/session/logout': return market.logout();
    case '/api/cart/items': return market.addToCart(string(body, 'productId'), string(body, 'variantId'), integer(body, 'quantity'));
    case '/api/cart/quantity': return market.setCartQty(string(body, 'lineId'), integer(body, 'quantity'));
    case '/api/orders': {
      if (!market.currentUser()) throw new HttpError(401, 'Sign in to continue.');
      if (body.delivery !== 'standard' && body.delivery !== 'pickup') throw new HttpError(400, 'Choose a delivery method.');
      return market.checkout({ name: string(body, 'name'), address: string(body, 'address', true), city: string(body, 'city', true), postalCode: string(body, 'postalCode', true), delivery: body.delivery, payment: 'demo' });
    }
    case '/api/wishlist': return market.toggleWishlist(string(body, 'productId'));
    case '/api/products/save': return market.saveProduct(productInput(body));
    case '/api/products/archive': return market.deleteProduct(string(body, 'productId'));
    case '/api/orders/status': {
      const status = string(body, 'status');
      if (!(ORDER_STATUSES as readonly string[]).includes(status)) throw new HttpError(400, 'Invalid order status.');
      return market.updateOrderStatus(string(body, 'orderId'), status as OrderStatus);
    }
    case '/api/reset': return market.reset();
    default: throw new HttpError(404, 'API endpoint not found.');
  }
}

export function createApiHandler() {
  const sessions = new Map<string, Session>();
  const timer = setInterval(() => {
    for (const [id, session] of sessions) if (Date.now() - session.touched > lifetime) sessions.delete(id);
  }, 60000);
  timer.unref();

  return {
    close(): void { clearInterval(timer); sessions.clear(); },
    async handle(request: IncomingMessage, response: ServerResponse): Promise<void> {
      try {
        const path = new URL(request.url ?? '/', 'http://127.0.0.1').pathname;
        if (request.headers.origin && request.headers.origin !== `http://${request.headers.host}`) throw new HttpError(403, 'Cross-origin API requests are not allowed.');
        if (request.method === 'GET' && path === '/api/health') { send(response, 200, { status: 'ok' }); return; }
        const cookie = request.headers.cookie?.split(';').map(value => value.trim()).find(value => value.startsWith(cookieName + '='));
        let sessionId = cookie?.slice(cookieName.length + 1);
        if (request.method === 'DELETE' && path === '/api/session') {
          if (sessionId) sessions.delete(sessionId);
          response.setHeader('Set-Cookie', `${cookieName}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
          send(response, 204);
          return;
        }
        let session = sessionId ? sessions.get(sessionId) : undefined;
        if (session && Date.now() - session.touched > lifetime) { sessions.delete(sessionId!); session = undefined; }
        if (!session) {
          const canStart = (request.method === 'GET' && path === '/api/state') || (request.method === 'POST' && path === '/api/users');
          if (!canStart) throw new HttpError(401, 'Session expired. Reload FORMA to start a new demo session.');
          if (sessions.size >= 100) throw new HttpError(503, 'Too many demo sessions. Try again later.');
          sessionId = randomUUID();
          session = { market: createMarket({ digest: (password, salt) => scryptSync(password, salt, 32).toString('hex') }), touched: Date.now() };
          sessions.set(sessionId, session);
          response.setHeader('Set-Cookie', `${cookieName}=${sessionId}; HttpOnly; SameSite=Lax; Path=/`);
        }
        session.touched = Date.now();
        const market = session.market;
        if (request.method === 'GET') {
          if (path === '/api/state') { send(response, 200, market.snapshot()); return; }
          if (path === '/api/cart') { send(response, 200, market.cart()); return; }
          if (path === '/api/products') { send(response, 200, market.products()); return; }
          if (path === '/api/orders') {
            if (!market.currentUser()) throw new HttpError(401, 'Sign in to continue.');
            send(response, 200, market.userOrders()); return;
          }
          throw new HttpError(404, 'API endpoint not found.');
        }
        if (request.method !== 'POST') throw new HttpError(405, 'Method not allowed.');
        const data = await mutate(market, path, await readBody(request));
        send(response, path === '/api/users' || path === '/api/orders' ? 201 : 200, { data: data ?? null, state: market.snapshot() });
      } catch (error) {
        send(response, error instanceof HttpError ? error.status : 400, { error: error instanceof Error ? error.message : 'Request failed.' });
      }
    },
  };
}
