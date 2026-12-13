import type { Page } from '@playwright/test';

export class CatalogPage {
  constructor(private readonly page: Page) {}

  openProduct(id: string) { return this.page.getByTestId('catalog-open-' + id).describe('open selected product'); }


  get count() {
    return this.page.getByTestId('catalog-count').describe('collection count');
  }

  get productNames() {
    return this.page.getByTestId('product-card').describe('product card').getByTestId('product-name').describe('product name');
  }

  get sort() { return this.page.getByTestId('catalog-sort').describe('collection sort order'); }

  category(categoryId: string) {
    return this.page.getByTestId('catalog-category-' + categoryId).describe(`${categoryId.replaceAll('-', ' ')} category`);
  }
}
