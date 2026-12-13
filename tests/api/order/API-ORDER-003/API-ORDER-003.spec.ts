import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import testData from './API-ORDER-003.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-ORDER-003 | Reject skipped and unknown order statuses', { tag: [Tags.API, Tags.ORDER] }, async ({ api, data }) => {

  for (const [index, variant] of data.variants.entries()) {
    await api.deleteSession();
    await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
    await api.addToCart(data.preconditions.cart);
    const created = await api.createOrder(data.preconditions.checkout);
    if (!created.ok) throw new Error(JSON.stringify(created.error));
    await api.login(data.preconditions.seller);
    const before = await api.state();
    await test.step(`${index + 1}. Reject status ${variant.status}.`, async () => {
      const response = await api.changeOrderStatus({ orderId: created.data.id, status: variant.status });
      const sessionSnapshot = await api.state();
      expect.soft({ status: response.status, error: response.error }, `Status ${variant.status} should return HTTP 400: ${variant.error}`).toEqual({ status: data.expected.status, error: { error: variant.error } });
      expect.soft(sessionSnapshot, 'Rejected transitions should preserve order status, payment and stock.').toEqual(before);
    });
  }
});
