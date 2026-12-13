import type { Page } from '@playwright/test';

export class CartPage {
  constructor(private readonly page: Page) {}

  get openFull() { return this.page.getByTestId('cart-open-full').describe('open full bag'); }
  get checkout() { return this.page.getByTestId('cart-checkout').describe('proceed to checkout'); }


  get stockWarning() { return this.page.getByTestId('cart-stock-warning').describe('bag stock warning'); }

  get rows() { return this.page.getByTestId('cart-line').describe('bag items'); }

  get name() { return this.page.getByTestId('cart-product-name').describe('bag product name'); }

  get size() { return this.page.getByTestId('cart-size').describe('bag size'); }

  get colour() { return this.page.getByTestId('cart-colour').describe('bag colour'); }

  get increase() { return this.page.getByTestId('cart-increase').describe('increase bag quantity'); }

  get decrease() { return this.page.getByTestId('cart-decrease').describe('decrease bag quantity'); }

  get quantity() { return this.page.getByTestId('cart-quantity').describe('bag quantity'); }

  get lineTotal() { return this.page.getByTestId('cart-line-total').describe('bag item total'); }

  get total() { return this.page.getByTestId('cart-total').describe('bag total'); }

  get remove() { return this.page.getByTestId('cart-remove').describe('remove bag item'); }
}
