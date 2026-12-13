import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import testData from './API-PRODUCT-002.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-PRODUCT-002 | Update product fields without losing unchanged data', { tag: [Tags.API, Tags.PRODUCT] }, async ({ api, data }) => {
  await api.registerSeller(uniqueEmail(data.preconditions.sellerEmail));
  const product = await api.createProduct(data.preconditions.product);

  await test.step('1. Update the product name and price.', async () => {
    const response = await api.saveProduct({ id: product.id, name: data.input.name, price: data.input.price });
    const savedProducts = await api.products();
    expect(response.status, 'Updating the owned product should return HTTP 200.').toBe(data.expected.status);
    expect(response.data, 'The updated product should have the new name and price while retaining variants, category and identity.').toEqual({ ...product, name: data.input.name, price: data.input.price });
    expect(savedProducts.find(item => item.id === product.id), 'The catalog should immediately return the updated product.').toEqual(response.data);
  });
});
