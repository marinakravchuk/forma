import { createTest, expect } from '@forma/framework/api-test';
import { Tags } from '@forma/framework/constants';
import testData from './API-CART-006.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-CART-006 | Reject unavailable products and variants', { tag: [Tags.API, Tags.CART] }, async ({ api, data }) => {

  for (const [index, variant] of data.variants.entries()) {
    await api.deleteSession();
    const before = await api.state();
    await test.step(`${index + 1}. Reject ${variant.name}.`, async () => {
      const response = await api.addCartItem(variant.input);
      const sessionSnapshot = await api.state();
      expect.soft({ status: response.status, error: response.error }, `${variant.name} should return HTTP 400: This size and colour are unavailable.`).toEqual(data.expected);
      expect.soft(sessionSnapshot, 'The unavailable option should not change the workspace.').toEqual(before);
    });
  }
});
