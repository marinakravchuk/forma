import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import testData from './API-PRODUCT-007.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-PRODUCT-007 | Remove obsolete variants from existing bags', { tag: [Tags.API, Tags.PRODUCT] }, async ({ api, data }) => {
  const email = uniqueEmail(data.preconditions.sellerEmail);
  await api.registerSeller(email);
  const product = await api.createProduct(data.preconditions.product);
  const buyer = await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.addToCart({ productId: product.id, variantId: product.variants[0].id, quantity: data.preconditions.quantity });
  await api.loginSeller(email);

  await test.step('1. Remove the M variant from the product.', async () => {
    const response = await api.saveProduct({ id: product.id, variants: data.input.variants });
    const sessionSnapshot = await api.state();
    expect({ status: response.status, variants: response.data?.variants }, 'Updating variants should return HTTP 200 and retain only White L with stock five.').toEqual({ status: data.expected.status, variants: data.input.variants });
    expect(sessionSnapshot.carts[buyer.id], 'The buyer bag should no longer contain the removed M variant.').toEqual(data.expected.empty);
  });
});
