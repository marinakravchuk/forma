import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import testData from './API-ORDER-004.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-ORDER-004 | Reject another seller’s order update', { tag: [Tags.API, Tags.ORDER] }, async ({ api, data }) => {
  const user = await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.addToCart(data.preconditions.cart);
  const created = await api.createOrder(data.preconditions.checkout);
  if (!created.ok) throw new Error(JSON.stringify(created.error));
  const order = created.data;
  await api.login(data.preconditions.seller);
  await api.login(data.preconditions.otherSeller);
  const before = await api.state();

  await test.step('1. Attempt to process another shop’s order.', async () => {
    const response = await api.changeOrderStatus({ orderId: order.id, status: data.input.status });
    const sessionSnapshot = await api.state();
    expect({ status: response.status, error: response.error }, 'Updating another shop’s order should return HTTP 400: Order not found in your shop.').toEqual(data.expected);
    expect(sessionSnapshot, 'The rejected order update should leave the workspace unchanged.').toEqual(before);
  });
});
