import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import testData from './API-HTTP-002.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-HTTP-002 | Reject a request exceeding the body-size limit', { tag: [Tags.API, Tags.HTTP] }, async ({ api, data }) => {
  const user = await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  const before = await api.state();

  await test.step('1. Submit a checkout body larger than 64 KiB.', async () => {
    const response = await api.createOrderRaw(data.input.character.repeat(data.input.length), data.input.headers);
    const sessionSnapshot = await api.state();
    expect({ status: response.status, error: response.error }, 'An oversized checkout body should return HTTP 413: Request body is too large.').toEqual(data.expected);
    expect(sessionSnapshot, 'An oversized body should leave the workspace unchanged.').toEqual(before);
  });
});
