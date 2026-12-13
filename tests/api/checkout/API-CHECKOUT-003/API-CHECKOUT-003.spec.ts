import { uniqueEmail } from '@forma/framework/data';
import data from './API-CHECKOUT-003.data.json' with { type: 'json' };
import { test, expect } from '@forma/framework/api-test';
import { Tags } from '@forma/framework/constants';

test('API-CHECKOUT-003 | Clear the buyer cart after successful checkout', {
  tag: [Tags.API, Tags.CHECKOUT],
}, async ({ api }) => {
  await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.addToCart(data.preconditions.cart);

  await test.step('1. Complete checkout.', async () => {
    const created = await api.createOrder(data.input.order);
    expect(created.status, 'Checkout should succeed before the cart is cleared').toBe(data.expected.createStatus);
  });

  await test.step('2. Read the buyer cart after checkout.', async () => {
    const response = await api.getCart();
    expect(response.status, 'Retrieving the cart after checkout should return HTTP 200').toBe(data.expected.cartStatus);
    expect(response.data, 'Successful checkout should remove all purchased cart lines').toEqual(data.expected.cart);
  });
});
