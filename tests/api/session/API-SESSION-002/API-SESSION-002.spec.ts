import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import testData from './API-SESSION-002.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-SESSION-002 | Restore the demo workspace seed data', { tag: [Tags.API, Tags.SESSION] }, async ({ api, data }) => {
  const user = await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.addToCart(data.preconditions.cart);

  await test.step('1. Reset the demo workspace.', async () => {
    const response = await api.resetWorkspace(data.input);
    const state = await api.state();
    const cart = await api.getCart();
    expect({ status: response.status, currentUserId: state.currentUserId, cart: cart.data, users: state.users.length, products: state.products.length }, 'Reset should return HTTP 200, sign out, empty the bag and restore six seed users and sixteen products.').toEqual(data.expected);
    expect(state.users.map(item => item.id), 'The temporary buyer should no longer exist after reset.').not.toContain(user.id);
  });
});
