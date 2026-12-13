import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import testData from './API-AUTH-005.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-AUTH-005 | Reject invalid credentials without changing identity', { tag: [Tags.API, Tags.AUTH] }, async ({ api, data }) => {
  const user = await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  const before = await api.state();

  await test.step('1. Attempt to sign in with an incorrect password.', async () => {
    const response = await api.signIn({ email: user.email, password: data.input.password });
    const sessionSnapshot = await api.state();
    expect({ status: response.status, error: response.error }, 'Incorrect credentials should return HTTP 401: Incorrect email or password.').toEqual(data.expected);
    expect(sessionSnapshot, 'Failed sign-in should preserve the current identity and workspace.').toEqual(before);
  });
});
