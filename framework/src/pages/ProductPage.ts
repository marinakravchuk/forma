import type { Page } from '@playwright/test';

export class ProductPage {
  constructor(private readonly page: Page) {}

  get heading() { return this.page.getByTestId('product-heading').describe('product heading'); }
  get price() { return this.page.getByTestId('product-price').describe('product unit price'); }


  get stock() { return this.page.getByTestId('product-stock').describe('available stock'); }
  get favourite() { return this.page.getByTestId('product-favourite').describe('save product to favourites'); }

  colour(name: string) {
    return this.page.getByTestId('product-colour-' + name).describe(`${name} colour`);
  }

  size(name: string) {
    return this.page.getByTestId('product-size-' + name).describe(`${name} size`);
  }

  get addToBag() {
    return this.page.getByTestId('product-add-to-bag').describe('add to bag');
  }

  get bagDialog() {
    return this.page.getByTestId('dialog-cart').describe('bag dialog');
  }
}
