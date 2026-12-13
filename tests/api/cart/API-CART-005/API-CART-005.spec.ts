import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import testData from './API-CART-005.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-CART-005 | Keep buyer and guest bags separate', { tag: [Tags.API, Tags.CART] }, async ({ api, data }) => {
  const user = await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.addToCart(data.preconditions.cart);

  await test.step('1. Sign out and inspect the guest bag.', async () => {
    await api.signOut({});
    const savedCart = await api.getCart();
    expect(savedCart.data, 'Signing out should reveal an empty guest bag.').toEqual(data.expected.empty);
  });

  await test.step('2. Sign in and restore the buyer bag.', async () => {
    await api.loginBuyer(user.email);
    const response = await api.getCart();
    expect(response.data?.map(item => ({ productId: item.product.id, variantId: item.variant.id, quantity: item.quantity })), 'Signing in should restore the buyer’s one White M Core Tee.').toEqual([data.preconditions.cart]);
  });
});
