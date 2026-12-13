import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import testData from './API-AUTH-002.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-AUTH-002 | Register a seller account', { tag: [Tags.API, Tags.AUTH] }, async ({ api, data }) => {
  data.input.email = uniqueEmail(data.input.email);

  await test.step('1. Register the seller account.', async () => {
    const response = await api.createUser(data.input);
    const state = await api.state();
    const actual = { status: response.status, name: response.data?.name, role: response.data?.role, isDemo: response.data?.isDemo };
    expect(actual, 'Registration should return HTTP 201 with Alex Example, the requested role and isDemo false.').toEqual({ status: data.expected.status, name: data.expected.name, role: data.expected.role, isDemo: data.expected.isDemo });
    expect(response.data?.email, 'The account email should be trimmed and lower case.').toBe(data.input.email.trim().toLowerCase());
    expect(state.currentUserId, 'The newly registered account should be signed in.').toBe(response.data?.id);
    expect(state.users.every(item => data.expected.privateFields.every(field => !(field in item))), 'Public user data should not expose a password, password hash or salt.').toBeTruthy();
    expect(state.sellers.find(item => item.ownerId === response.data?.id), 'The seller should own Coverage Studio in Madrid.').toMatchObject({ name: data.input.shopName, city: data.input.city, id: response.data?.sellerId });
  });
});
