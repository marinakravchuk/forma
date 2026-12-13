import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import testData from './API-HTTP-001.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-HTTP-001 | Reject invalid checkout body formats', { tag: [Tags.API, Tags.HTTP] }, async ({ api, data, baseURL }) => {

  for (const [index, variant] of data.variants.entries()) {
    variant.headers.Origin = new URL(variant.headers.Origin, baseURL).origin;
    await api.deleteSession();
    await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
    const before = await api.state();
    await test.step(`${index + 1}. Reject ${variant.name}.`, async () => {
      const response = await api.createOrderRaw(variant.body, variant.headers);
      const sessionSnapshot = await api.state();
      expect.soft({ status: response.status, error: response.error }, `${variant.name} should return HTTP ${variant.status}: ${variant.error}`).toEqual({ status: variant.status, error: { error: variant.error } });
      expect.soft(sessionSnapshot, 'Rejected transport input should leave the workspace unchanged.').toEqual(before);
    });
  }
});
