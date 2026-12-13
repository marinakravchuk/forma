import { uniqueEmail } from '@forma/framework/data';
import data from './API-CHECKOUT-011.data.json' with { type: 'json' };
import { test, expect } from '@forma/framework/api-test';
import { Tags } from '@forma/framework/constants';

test('API-CHECKOUT-011 | Reject checkout after stock falls below cart quantity', {
  tag: [Tags.API, Tags.CHECKOUT],
}, async ({ api }) => {
  const sellerEmail = uniqueEmail(data.preconditions.sellerEmail);
  const buyerEmail = uniqueEmail(data.preconditions.buyerEmail);
  await api.registerSeller(sellerEmail);
  const product = await api.createProduct(data.preconditions.product);
  await api.registerBuyer(buyerEmail);
  await api.addToCart({ productId: product.id, variantId: product.variants[0].id, quantity: data.preconditions.quantity });
  await api.loginSeller(sellerEmail);
  await api.updateProduct({ id: product.id, variants: product.variants.map(variant => ({ ...variant, stock: data.preconditions.remainingStock })) });
  await api.loginBuyer(buyerEmail);
  const before = await api.checkoutState();

  await test.step('1. Submit checkout with stale stock and verify no partial changes.', async () => {
    const response = await api.createOrder(data.input.order);
    const checkoutSnapshot = await api.checkoutState();
    expect(response.status, 'Checkout exceeding the current stock should return HTTP 400').toBe(data.expected.status);
    expect(response.error, 'The rejection should identify the product whose stock changed').toEqual({ error: data.expected.error });
    expect(checkoutSnapshot, 'Rejected checkout should preserve the stale cart, current inventory and existing orders').toEqual(before);
  });
});
