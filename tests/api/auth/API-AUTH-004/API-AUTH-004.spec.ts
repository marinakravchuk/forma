import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import testData from './API-AUTH-004.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-AUTH-004 | Reject a duplicate email ignoring case', { tag: [Tags.API, Tags.AUTH] }, async ({ api, data }) => {
  const user = await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  data.input.email = user.email.toUpperCase();
  const before = await api.state();

  await test.step('1. Register an email already owned by another account.', async () => {
    const response = await api.createUser(data.input);
    const sessionSnapshot = await api.state();
    expect({ status: response.status, error: response.error }, 'Duplicate registration should return HTTP 400: An account with this email already exists. Try signing in.').toEqual(data.expected);
    expect(sessionSnapshot, 'Duplicate registration should leave the entire workspace unchanged.').toEqual(before);
  });
});
