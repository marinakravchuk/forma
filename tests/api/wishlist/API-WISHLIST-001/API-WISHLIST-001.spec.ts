import { createTest, expect } from '@forma/framework/api-test';
import { Tags } from '@forma/framework/constants';
import testData from './API-WISHLIST-001.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-WISHLIST-001 | Toggle a favourite on and off', { tag: [Tags.API, Tags.WISHLIST] }, async ({ api, data }) => {
  await api.state();

  await test.step('1. Save Core Tee to favourites.', async () => {
    const response = await api.toggleWishlist(data.input);
    expect(response.status, 'Saving Core Tee should return HTTP 200.').toBe(data.expected.status);
    expect(response.data, 'Favourites should contain exactly one product.').toHaveLength(data.expected.saved.length);
    expect(response.data, 'Favourites should contain Core Tee (p2).').toContain(data.expected.saved[0]);
  });

  await test.step('2. Remove Core Tee from favourites.', async () => {
    const response = await api.toggleWishlist(data.input);
    expect(response.status, 'Removing Core Tee should return HTTP 200.').toBe(data.expected.status);
    expect(response.data, 'Favourites should be empty after removing Core Tee.').toHaveLength(data.expected.empty.length);
  });
});
