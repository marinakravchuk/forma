import { createTest, expect } from '@forma/framework/api-test';
import { Tags } from '@forma/framework/constants';
import testData from './API-CART-004.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-CART-004 | Validate cart quantity changes', { tag: [Tags.API, Tags.CART] }, async ({ api, data }) => {

  for (const [index, variant] of data.variants.entries()) {
    await api.deleteSession();
    await api.state();
    await api.addToCart(data.preconditions.cart);
    const before = await api.checkoutState();
    await test.step(`${index + 1}. Reject ${variant.name}.`, async () => {
      const response = await api.changeCartQuantity(variant.input);
      const checkoutSnapshot = await api.checkoutState();
      expect.soft({ status: response.status, error: response.error }, `${variant.name} should return HTTP 400: ${variant.expected.error.error}`).toEqual(variant.expected);
      expect.soft(checkoutSnapshot, 'Rejected quantity changes should preserve orders, bags and stock.').toEqual(before);
    });
  }
});
