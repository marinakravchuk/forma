import { uniqueEmail } from '@forma/framework/data';
import data from './API-CHECKOUT-012.data.json' with { type: 'json' };
import { test, expect } from '@forma/framework/api-test';
import { Tags } from '@forma/framework/constants';

test('API-CHECKOUT-012 | Decrease only the purchased variant stock', {
  tag: [Tags.API, Tags.CHECKOUT],
}, async ({ api }) => {
  await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.addToCart(data.preconditions.cart);
  const before = (await api.checkoutState()).products;

  await test.step('1. Complete checkout and verify the exact inventory change.', async () => {
    const response = await api.createOrder(data.input.order);
    const expectedProducts = before.map(product => product.id === data.preconditions.cart.productId ? {
      ...product,
      variants: product.variants.map(variant => variant.id === data.preconditions.cart.variantId ? { ...variant, stock: variant.stock - data.preconditions.cart.quantity } : variant),
    } : product);
    const checkoutSnapshot = await api.checkoutState();
    expect(response.status, 'Checkout with available stock should return HTTP 201').toBe(data.expected.status);
    expect(checkoutSnapshot.products, 'Only the purchased variant stock should decrease by the purchased quantity').toEqual(expectedProducts);
  });
});
