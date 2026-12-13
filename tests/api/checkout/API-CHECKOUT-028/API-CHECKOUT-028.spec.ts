import { uniqueEmail } from '@forma/framework/data';
import data from './API-CHECKOUT-028.data.json' with { type: 'json' };
import { test, expect } from '@forma/framework/api-test';
import { Tags } from '@forma/framework/constants';

test('API-CHECKOUT-028 | Reject malformed checkout JSON', {
  tag: [Tags.API, Tags.CHECKOUT],
}, async ({ api }) => {
  await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.addToCart(data.preconditions.cart);
  const before = await api.checkoutState();

  await test.step('1. Submit the invalid request and verify rejection without changes.', async () => {
    const response = await api.createOrderRaw(data.input.body, data.input.headers);
    const checkoutSnapshot = await api.checkoutState();
    expect(response.status, `The rejected request should return HTTP ${data.expected.status}`).toBe(data.expected.status);
    expect(response.error, `The rejected request should report: ${data.expected.error}`).toEqual({ error: data.expected.error });
    expect(checkoutSnapshot, 'Rejected requests should leave all orders, carts and product stock unchanged').toEqual(before);
  });
});
