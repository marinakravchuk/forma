import { createTest, expect } from '@forma/framework/api-test';
import { Tags } from '@forma/framework/constants';
import testData from './API-WISHLIST-002.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-WISHLIST-002 | Reject a nonexistent favourite', { tag: [Tags.API, Tags.WISHLIST] }, async ({ api, data }) => {
  const before = await api.state();

  await test.step('1. Save a nonexistent product to favourites.', async () => {
    const response = await api.toggleWishlist(data.input);
    const sessionSnapshot = await api.state();
    expect({ status: response.status, error: response.error }, 'An unknown favourite should return HTTP 400: Product not found.').toEqual(data.expected);
    expect(sessionSnapshot, 'The failed favourite action should leave the workspace unchanged.').toEqual(before);
  });
});
