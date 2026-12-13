import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import testData from './API-ORDER-006.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-ORDER-006 | Prevent cancelling a shipped order', { tag: [Tags.API, Tags.ORDER] }, async ({ api, data }) => {
  const user = await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.addToCart(data.preconditions.cart);
  const created = await api.createOrder(data.preconditions.checkout);
  if (!created.ok) throw new Error(JSON.stringify(created.error));
  const order = created.data;
  await api.login(data.preconditions.seller);
  for (const status of data.preconditions.statuses) {
    const response = await api.changeOrderStatus({ orderId: order.id, status });
    if (!response.ok) throw new Error(JSON.stringify(response.error));
  }
  const before = await api.state();

  await test.step('1. Attempt to cancel the shipped order.', async () => {
    const response = await api.changeOrderStatus({ orderId: order.id, status: data.input.status });
    const sessionSnapshot = await api.state();
    expect({ status: response.status, error: response.error }, 'Cancelling a shipped order should return HTTP 400: This status change is unavailable.').toEqual(data.expected);
    expect(sessionSnapshot, 'The shipped order, payment and stock should remain unchanged.').toEqual(before);
  });
});
