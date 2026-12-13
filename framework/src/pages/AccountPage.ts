import type { Page } from '@playwright/test';

export class AccountPage {
  constructor(private readonly page: Page) {}

  get orders() { return this.page.getByTestId('account-order').describe('order history cards'); }
  get orderNumbers() { return this.orders.getByTestId('account-order-number').describe('order history numbers'); }
  get orderTotals() { return this.orders.getByTestId('account-order-total').describe('order history totals'); }
  get orderQuantities() { return this.orders.getByTestId('account-order-quantity').describe('order history quantities'); }
  get orderStatuses() { return this.orders.getByTestId('order-status').describe('order history statuses'); }


  get logout() { return this.page.getByTestId('account-logout').describe('sign out'); }

  get signIn() {
    return this.page.getByTestId('account-sign-in').describe('sign in or register');
  }

  get demoBuyer() {
    return this.page.getByTestId('dialog-auth').describe('sign-in dialog').getByTestId('auth-demo-buyer').describe('demo buyer sign-in');
  }

  get greeting() {
    return this.page.getByTestId('account-greeting').describe('account greeting');
  }

  receipt(id: string) { return this.page.getByTestId('account-receipt-' + id).describe('download confirmation from order history'); }
}
