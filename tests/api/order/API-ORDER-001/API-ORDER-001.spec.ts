import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import testData from './API-ORDER-001.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-ORDER-001 | Advance an order through fulfilment', { tag: [Tags.API, Tags.ORDER] }, async ({ api, data }) => {
  const user = await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.addToCart(data.preconditions.cart);
  const created = await api.createOrder(data.preconditions.checkout);
  if (!created.ok) throw new Error(JSON.stringify(created.error));
  const order = created.data;
  await api.login(data.preconditions.seller);

  for (const [index, status] of data.input.statuses.entries()) {
    await test.step(`${index + 1}. Set order status to ${status}.`, async () => {
      const response = await api.changeOrderStatus({ orderId: order.id, status });
      expect({ status: response.status, orderStatus: response.data?.status, paymentStatus: response.data?.paymentStatus, refundAmount: response.data?.refundAmount }, `The order should become ${status}, remain paid and have zero refund, with HTTP 200.`).toEqual({ status: data.expected.status, orderStatus: status, paymentStatus: data.expected.paymentStatus, refundAmount: data.expected.refundAmount });
    });
  }
});
