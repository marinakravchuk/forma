import { uniqueEmail } from '@forma/framework/data';
import data from './API-CHECKOUT-023.data.json' with { type: 'json' };
import { test, expect } from '@forma/framework/api-test';
import { Tags } from '@forma/framework/constants';

test('API-CHECKOUT-023 | Validate cart quantity values', {
  tag: [Tags.API, Tags.CHECKOUT],
}, async ({ api }) => {
  for (const [index, variant] of data.variants.entries()) {
    await api.deleteSession();
    await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
    await api.addToCart(data.preconditions.cart);
    const before = await api.checkoutState();

    await test.step(`${index + 1}. Reject ${variant.name}.`, async () => {
      const response = await api.addCartItem(variant.input.body);
      const checkoutSnapshot = await api.checkoutState();
      expect.soft(response.status, `${variant.name} should return HTTP ${variant.expected.status}`).toBe(variant.expected.status);
      expect.soft(response.error, `${variant.name} should report: ${variant.expected.error}`).toEqual({ error: variant.expected.error });
      expect.soft(checkoutSnapshot, `${variant.name} should leave orders, carts and product stock unchanged`).toEqual(before);
    });
  }
});
