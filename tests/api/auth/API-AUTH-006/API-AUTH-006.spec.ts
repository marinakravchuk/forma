import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import testData from './API-AUTH-006.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-AUTH-006 | Merge guest data when signing in', { tag: [Tags.API, Tags.AUTH] }, async ({ api, data }) => {
  const user = await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.addToCart(data.preconditions.cart);
  await api.signOut({});
  await api.addToCart(data.preconditions.guestCart);
  await api.toggleWishlist(data.preconditions.wishlist);

  await test.step('1. Sign in and merge the guest bag and favourites.', async () => {
    await api.loginBuyer(user.email);
    const cart = await api.getCart();
    const state = await api.state();
    expect({ quantity: cart.data?.[0]?.quantity, wishlist: state.wishlists[user.id] }, 'Sign-in should merge three White M Core Tees and one p2 favourite into the buyer account.').toEqual({ quantity: data.expected.quantity, wishlist: data.expected.wishlist });
    expect(cart.data, 'The merged bag should contain exactly one line.').toHaveLength(data.expected.lineCount);
  });

  await test.step('2. Sign out and inspect the guest bag.', async () => {
    await api.signOut({});
    const savedCart = await api.getCart();
    expect(savedCart.data, 'The guest bag should be empty after its contents were merged.').toEqual(data.expected.empty);
  });
});
