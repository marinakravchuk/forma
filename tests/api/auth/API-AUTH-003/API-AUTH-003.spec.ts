import { createTest, expect } from '@forma/framework/api-test';
import { Tags } from '@forma/framework/constants';
import testData from './API-AUTH-003.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-AUTH-003 | Validate registration fields', { tag: [Tags.API, Tags.AUTH] }, async ({ api, data }) => {

  for (const [index, variant] of data.variants.entries()) {
    await api.deleteSession();
    const before = await api.state();
    await test.step(`${index + 1}. Reject ${variant.name}.`, async () => {
      const response = await api.createUser(variant.input);
      const after = await api.state();
      expect.soft({ status: response.status, error: response.error }, `${variant.name} should return HTTP ${variant.expected.status}: ${variant.expected.error.error}`).toEqual(variant.expected);
      expect.soft({ users: after.users, sellers: after.sellers, currentUserId: after.currentUserId }, 'Rejected registration should preserve users, shops and the anonymous identity.').toEqual({ users: before.users, sellers: before.sellers, currentUserId: before.currentUserId });
    });
  }
});
