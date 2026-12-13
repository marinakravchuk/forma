import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import testData from './API-PRODUCT-005.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-PRODUCT-005 | Reject edits to another seller’s product', { tag: [Tags.API, Tags.PRODUCT] }, async ({ api, data }) => {
  await api.registerSeller(uniqueEmail(data.preconditions.sellerEmail));
  const before = await api.state();

  await test.step('1. Attempt to edit another shop’s Core Tee.', async () => {
    const response = await api.saveProduct(data.input.update);
    const sessionSnapshot = await api.state();
    expect({ status: response.status, error: response.error }, 'Editing another shop’s product should return HTTP 400: You can only edit products in your shop.').toEqual({ status: data.expected.status, error: data.expected.edit });
    expect(sessionSnapshot, 'The rejected edit should leave the workspace unchanged.').toEqual(before);
  });

  await test.step('2. Attempt to archive another shop’s Core Tee.', async () => {
    const response = await api.archiveProduct(data.input.archive);
    const sessionSnapshot = await api.state();
    expect({ status: response.status, error: response.error }, 'Archiving another shop’s product should return HTTP 400: You can only archive your own products.').toEqual({ status: data.expected.status, error: data.expected.archive });
    expect(sessionSnapshot, 'The rejected archive should leave the workspace unchanged.').toEqual(before);
  });
});
