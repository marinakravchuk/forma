import type { Page } from '@playwright/test';

export class ShopPage {
  constructor(private readonly page: Page) {}

  get accountOrders() { return this.page.getByTestId('account-menu-orders').describe('open account and orders'); }

  get account() { return this.page.getByTestId('header-account').describe('account menu or sign in'); }

  get searchToggle() { return this.page.getByTestId('header-search-toggle').describe('product search'); }

  get searchInput() { return this.page.getByTestId('header-search-input').describe('search query'); }

  get searchSubmit() { return this.page.getByTestId('header-search-submit').describe('search products'); }

  get wishlist() { return this.page.getByTestId('header-wishlist').describe('favourites'); }

  get emptyTitle() { return this.page.getByTestId('empty-state-title').describe('empty state message'); }

  get bag() { return this.page.getByTestId('header-bag').describe('bag counter'); }

  get notification() { return this.page.getByTestId('notification-message').last().describe('latest notification'); }
  get dialogNotification() { return this.page.getByTestId('dialog-notification').describe('bag notification'); }
}
