import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import testData from './API-PRODUCT-004.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-PRODUCT-004 | Validate product fields and variants', { tag: [Tags.API, Tags.PRODUCT] }, async ({ api, data }) => {

  for (const [index, variant] of data.variants.entries()) {
    await api.deleteSession();
    await api.registerSeller(uniqueEmail(data.preconditions.sellerEmail));
    const before = await api.state();
    await test.step(`${index + 1}. Reject ${variant.name}.`, async () => {
      const response = await api.saveProduct(variant.input);
      const sessionSnapshot = await api.state();
      expect.soft({ status: response.status, error: response.error }, `${variant.name} should return HTTP 400: ${variant.expected.error.error}`).toEqual(variant.expected);
      expect.soft(sessionSnapshot, 'Rejected product data should leave the workspace unchanged.').toEqual(before);
    });
  }
});
