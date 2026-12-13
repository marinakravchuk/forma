import type { Locator, Page } from '@playwright/test';

export class OrderPage {
  constructor(private readonly page: Page) {}

  get history() { return this.page.getByTestId('order-history-link').describe('open order history'); }


  get pickupPoint() { return this.page.getByTestId('order-pickup-point').describe('pickup collection point'); }

  get confirmation() {
    return this.page.getByTestId('order-confirmation').describe('order confirmation');
  }

  get successNotification() {
    return this.page.getByTestId('notification-success').last().getByTestId('notification-message').describe('order success notification');
  }

  get number() {
    return this.page.getByTestId('order-number').describe('order number');
  }

  get items() {
    return this.page.getByTestId('order-items').describe('order items');
  }

  get deliveryDetails() {
    return this.page.getByTestId('order-delivery').describe('delivery details');
  }

  get bagButton() {
    return this.page.getByTestId('header-bag').describe('bag');
  }

  get itemRows() {
    return this.items.getByTestId('order-item').describe('order item');
  }

  get recipientName() {
    return this.deliveryDetails.getByTestId('order-recipient-name').describe('recipient name');
  }

  get address() {
    return this.deliveryDetails.getByTestId('order-address').describe('delivery address');
  }

  itemName(row: Locator) {
    return row.getByTestId('order-item-name').describe('product name');
  }

  itemVariant(row: Locator) {
    return row.getByTestId('order-item-variant').describe('size and colour');
  }

  itemQuantityAndPrice(row: Locator) {
    return row.getByTestId('order-item-quantity-price').describe('quantity and unit price');
  }

  get total() {
    return this.page.getByTestId('order-total').describe('order total');
  }

  get download() { return this.page.getByTestId('order-download').describe('download order confirmation'); }
}
