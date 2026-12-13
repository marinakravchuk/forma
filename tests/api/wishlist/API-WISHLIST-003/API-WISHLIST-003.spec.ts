import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import testData from './API-WISHLIST-003.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-WISHLIST-003 | Keep favourites private to each buyer', { tag: [Tags.API, Tags.WISHLIST] }, async ({ api, data }) => {
  const user = await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.toggleWishlist(data.input);

  await test.step('1. Switch to another buyer.', async () => {
    const other = await api.registerBuyer(uniqueEmail(data.preconditions.otherEmail));
    const state = await api.state();
    expect(state.wishlists[other.id] ?? [], 'The second buyer should have no favourites.').toEqual(data.expected.empty);
    expect(state.wishlists[user.id], 'The first buyer should retain Core Tee in favourites.').toEqual(data.expected.saved);
  });
});
