import type { Page } from '@playwright/test';
import type { ContactDetails, ShippingAddress } from '../models/checkout';

export class CheckoutPage {
  constructor(private readonly page: Page) {}

  get error() { return this.page.getByTestId('checkout-error').describe('checkout error'); }

  get pickup() { return this.page.getByTestId('checkout-delivery-pickup').describe('pickup delivery'); }

  get recipientName() {
    return this.page.getByTestId('checkout-recipient-name').describe('recipient name');
  }

  get accountEmail() {
    return this.page.getByTestId('checkout-account-email').describe('account email');
  }

  get standardDelivery() {
    return this.page.getByTestId('checkout-delivery-standard').describe('standard delivery');
  }

  get streetAddress() {
    return this.page.getByTestId('checkout-street-address').describe('street address');
  }

  get city() {
    return this.page.getByTestId('checkout-city').describe('city');
  }

  get postcode() {
    return this.page.getByTestId('checkout-postcode').describe('postcode');
  }

  get placeOrder() {
    return this.page.getByTestId('checkout-place-order').describe('place order');
  }

  async fillContactDetails(contact: ContactDetails) {
    await this.recipientName.fill(contact.recipientName);
  }

  async fillShippingAddress(address: ShippingAddress) {
    await this.streetAddress.fill(address.street);
    await this.city.fill(address.city);
    await this.postcode.fill(address.postcode);
  }
}
