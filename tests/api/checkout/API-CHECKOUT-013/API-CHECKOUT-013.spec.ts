import { uniqueEmail } from '@forma/framework/data';
import testData from './API-CHECKOUT-013.data.json' with { type: 'json' };
import { createTest, expect } from '@forma/framework/api-test';
import { Tags } from '@forma/framework/constants';

const test = createTest(testData);

test('API-CHECKOUT-013 | Assign unique stable identifiers to successive orders', {
  tag: [Tags.API, Tags.CHECKOUT],
}, async ({ api, data }) => {
  await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.addToCart(data.preconditions.cart);

  await test.step('1. Create the first order and verify its identifiers.', async () => {
    const { status, data: order } = await api.createOrder(data.input.order);
    data.expected.firstOrder = order;
    data.expected.firstId = order?.id;
    data.expected.firstNumber = order?.number;
    expect(status, 'The first order should be created with HTTP 201').toBe(data.expected.createStatus);
    expect(order?.id, 'The first order should have a nonempty order ID').toMatch(new RegExp(data.expected.idPattern));
    expect(order?.number, 'The first order should have an FM order number').toMatch(new RegExp(data.expected.numberPattern));
  });

  await test.step('2. Create another order and verify unique identifiers survive retrieval.', async () => {
    await api.addToCart(data.preconditions.cart);
    const { status, data: second } = await api.createOrder(data.input.order);
    const saved = (await api.getOrders()).data;
    expect(status, 'The second order should be created with HTTP 201').toBe(data.expected.createStatus);
    expect(second?.id, 'The second order should have a nonempty order ID').toMatch(new RegExp(data.expected.idPattern));
    expect(second?.number, 'The second order should have an FM order number').toMatch(new RegExp(data.expected.numberPattern));
    expect(second?.id, 'Different orders should have different IDs').not.toBe(data.expected.firstId);
    expect(second?.number, 'Different orders in one workspace should have different order numbers').not.toBe(data.expected.firstNumber);
    expect(saved, 'Both orders should be saved without creating any additional order').toHaveLength(data.expected.orderCount);
    expect(saved, 'Repeated retrieval should retain both original IDs and order numbers').toEqual(expect.arrayContaining([data.expected.firstOrder, second]));
  });
});
