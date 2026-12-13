import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import testData from './API-CART-007.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-CART-007 | Cap merged guest quantities at available stock', { tag: [Tags.API, Tags.CART] }, async ({ api, data }) => {
  const user = await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.addToCart(data.preconditions.cart);
  await api.signOut({});
  await api.addToCart(data.preconditions.guestCart);

  await test.step('1. Sign in and merge the two bags.', async () => {
    await api.loginBuyer(user.email);
    const cart = await api.getCart();
    expect({ quantity: cart.data?.[0]?.quantity, lineCount: cart.data?.length }, 'The merged bag should contain one White M Core Tee line capped at the eight available units.').toEqual(data.expected);
  });
});
