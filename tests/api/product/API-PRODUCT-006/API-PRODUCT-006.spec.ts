import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import testData from './API-PRODUCT-006.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-PRODUCT-006 | Reject buyer access to product management', { tag: [Tags.API, Tags.PRODUCT] }, async ({ api, data }) => {
  const user = await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  const before = await api.state();

  await test.step('1. Attempt to publish a product as a buyer.', async () => {
    const response = await api.saveProduct(data.input);
    const sessionSnapshot = await api.state();
    expect({ status: response.status, error: response.error }, 'A buyer product submission should return HTTP 400: Open the seller dashboard to use this feature.').toEqual(data.expected);
    expect(sessionSnapshot, 'The rejected buyer action should leave the workspace unchanged.').toEqual(before);
  });
});
