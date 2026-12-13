import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import testData from './API-PRODUCT-001.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  const seller = await api.registerSeller(uniqueEmail(data.preconditions.sellerEmail));
  const reference = (await api.products()).find(product => product.id === data.preconditions.referenceProductId);
  if (!reference) throw new Error('The reference product is absent from the catalog.');
  data.input.price = reference.price;
  data.expected.result.price = reference.price;
  if (!seller.sellerId) throw new Error('The prepared seller has no shop.');
  data.expected.sellerId = seller.sellerId;
  data.expected.message = formatMessage(data.expected.message, { price: reference.price }, data.expected.locale);
});

test('API-PRODUCT-001 | Create a product with normalized variants', { tag: [Tags.API, Tags.PRODUCT] }, async ({ api, data }) => {
  await test.step('1. Publish the product.', async () => {
    const response = await api.saveProduct(data.input);
    const savedProducts = await api.products();
    expect({ status: response.status, name: response.data?.name, price: response.data?.price, active: response.data?.active, variants: response.data?.variants }, data.expected.message).toEqual(data.expected.result);
    expect(response.data?.sellerId, 'The product should belong to the authenticated seller’s shop.').toBe(data.expected.sellerId);
    expect(savedProducts.find(item => item.id === response.data?.id), 'The active catalog should contain the newly published product.').toEqual(response.data);
  });
});
