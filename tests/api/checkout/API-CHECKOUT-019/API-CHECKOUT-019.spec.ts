import { uniqueEmail } from '@forma/framework/data';
import data from './API-CHECKOUT-019.data.json' with { type: 'json' };
import { test, expect } from '@forma/framework/api-test';
import { Tags } from '@forma/framework/constants';

test('API-CHECKOUT-019 | Ignore a forged order owner in the checkout body', {
  tag: [Tags.API, Tags.CHECKOUT],
}, async ({ api }) => {
  const otherEmail = uniqueEmail(data.preconditions.otherBuyerEmail);
  const other = await api.registerBuyer(otherEmail);
  const email = uniqueEmail(data.preconditions.buyerEmail);
  const buyer = await api.registerBuyer(email);
  await api.addToCart(data.preconditions.cart);

  await test.step('1. Submit a forged buyer ID and verify the authenticated buyer owns the order.', async () => {
    const { status, data: order } = await api.createOrder({ ...data.input.order, userId: other.id, customer: { ...data.input.forgedCustomer, email: otherEmail } });
    const savedOrders = await api.getOrders();
    expect(status, 'Checkout should ignore unsupported ownership fields and return HTTP 201').toBe(data.expected.status);
    expect(order?.userId, 'The order should belong to the authenticated buyer').toBe(buyer.id);
    expect(order?.customer, 'Customer identity should use the authenticated email and submitted recipient name').toEqual({ name: data.input.order.name, email });
    expect(savedOrders.data, 'The authenticated buyer should see the created order').toEqual([order]);
  });

  await test.step('2. Sign in as the other buyer and retrieve their orders.', async () => {
    await api.loginBuyer(otherEmail);
    const savedOrders = await api.getOrders();
    expect(savedOrders.data, 'The forged buyer should not receive the created order').toEqual(data.expected.otherBuyerOrders);
  });
});
