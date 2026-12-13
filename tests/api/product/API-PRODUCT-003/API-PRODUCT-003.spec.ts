import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import testData from './API-PRODUCT-003.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-PRODUCT-003 | Archive and restore an owned product', { tag: [Tags.API, Tags.PRODUCT] }, async ({ api, data }) => {
  await api.registerSeller(uniqueEmail(data.preconditions.sellerEmail));
  const product = await api.createProduct(data.preconditions.product);

  await test.step('1. Archive the product.', async () => {
    const response = await api.archiveProduct({ productId: product.id });
    const savedProducts = await api.products();
    expect(response.status, 'Archiving should return HTTP 200.').toBe(data.expected.status);
    expect(response.data?.active, 'Archiving should set active to the boolean false.').toBe(data.expected.archived);
    expect(savedProducts.map(item => item.id), 'The archived product should be absent from the active catalog.').not.toContain(product.id);
  });

  await test.step('2. Restore the product.', async () => {
    const response = await api.saveProduct({ id: product.id, active: data.input.active });
    const savedProducts = await api.products();
    expect(response.status, 'Restoring should return HTTP 200.').toBe(data.expected.status);
    expect(response.data?.active, 'Restoring should set active to the boolean true.').toBe(data.expected.restored);
    expect(savedProducts.find(item => item.id === product.id), 'The restored product should reappear in the active catalog.').toEqual(response.data);
  });
});
