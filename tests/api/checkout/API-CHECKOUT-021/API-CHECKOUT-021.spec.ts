import { uniqueEmail } from '@forma/framework/data';
import data from './API-CHECKOUT-021.data.json' with { type: 'json' };
import { test, expect } from '@forma/framework/api-test';
import { Tags } from '@forma/framework/constants';

test('API-CHECKOUT-021 | Reject repeated checkout without creating a duplicate order', {
  tag: [Tags.API, Tags.CHECKOUT],
}, async ({ api }) => {
  await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.addToCart(data.preconditions.cart);

  await test.step('1. Place the original order successfully.', async () => {
    const response = await api.createOrder(data.input.order);
    const savedOrders = await api.getOrders();
    expect(response.status, 'The initial checkout should return HTTP 201').toBe(data.expected.createStatus);
    expect(savedOrders.data, 'The initial checkout should create exactly one buyer order').toHaveLength(data.expected.orderCount);
  });
  const before = await api.checkoutState();

  await test.step('2. Repeat checkout and verify there is no duplicate or extra stock change.', async () => {
    const response = await api.createOrder(data.input.order);
    const checkoutSnapshot = await api.checkoutState();
    expect(response.status, 'Checkout repeated against the cleared cart should return HTTP 400').toBe(data.expected.repeatStatus);
    expect(response.error, 'The repeated checkout should explain that the cart is empty').toEqual({ error: data.expected.error });
    expect(checkoutSnapshot, 'Repeated checkout should not create another order or change cart and inventory').toEqual(before);
  });
});
