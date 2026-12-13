import type { Page, Route } from '@playwright/test';
import { ApiRoutes } from '../config/apiRoutes';

function signal() {
  let resolve!: () => void;
  const promise = new Promise<void>(done => { resolve = done; });
  return { promise, resolve };
}

export class CheckoutMock {
  private next?: (route: Route) => Promise<void>;
  private held?: { received: ReturnType<typeof signal>; released: ReturnType<typeof signal> };
  private disposing = false;

  constructor(private readonly page: Page) {}

  async install() {
    await this.page.route(url => url.pathname === ApiRoutes.orders, async route => {
      if (route.request().method() !== 'POST' || !this.next) {
        await route.continue();
        return;
      }
      const action = this.next;
      this.next = undefined;
      await action(route);
    });
  }

  failNextOrder(response: { status: number; body: Record<string, unknown> }) {
    this.arm(route => route.fulfill({ status: response.status, json: response.body }));
  }

  disconnectNextOrder() {
    this.arm(route => route.abort('internetdisconnected'));
  }

  holdNextOrder() {
    if (this.held) throw new Error('An order is already held.');
    const held = { received: signal(), released: signal() };
    this.arm(async route => {
      held.received.resolve();
      await held.released.promise;
      if (this.disposing) await route.abort();
      else await route.continue();
    });
    this.held = held;
  }

  async waitForHeldOrder() {
    if (!this.held) throw new Error('No order hold is configured.');
    await this.held.received.promise;
  }

  releaseOrder() {
    if (!this.held) throw new Error('No order hold is configured.');
    this.held.released.resolve();
  }

  async dispose() {
    this.disposing = true;
    this.held?.released.resolve();
    await this.page.unrouteAll({ behavior: 'wait' });
  }

  private arm(action: (route: Route) => Promise<void>) {
    if (this.next) throw new Error('The previous checkout mock has not been consumed.');
    this.next = action;
  }
}
