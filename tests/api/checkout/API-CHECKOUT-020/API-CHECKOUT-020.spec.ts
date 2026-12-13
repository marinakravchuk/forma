import { uniqueEmail } from '@forma/framework/data';
import testData from './API-CHECKOUT-020.data.json' with { type: 'json' };
import { createTest, expect } from '@forma/framework/api-test';
import { Tags } from '@forma/framework/constants';

const test = createTest(testData);

test('API-CHECKOUT-020 | Keep another buyer orders and cart isolated during checkout', {
  tag: [Tags.API, Tags.CHECKOUT],
}, async ({ api, data }) => {
  const email = uniqueEmail(data.preconditions.buyerEmail);
  const otherEmail = uniqueEmail(data.preconditions.otherBuyerEmail);
  await api.registerBuyer(email);
  await api.addToCart(data.preconditions.cart);
  await api.registerBuyer(otherEmail);
  const otherCart = await api.addToCart(data.preconditions.otherCart);
  await api.loginBuyer(email);

  await test.step('1. Place an order for the first buyer.', async () => {
    const { status, data: order } = await api.createOrder(data.input.order);
    data.expected.createdOrder = order;
    const savedOrders = await api.getOrders();
    expect(status, 'The first buyer checkout should return HTTP 201').toBe(data.expected.status);
    expect(savedOrders.data, 'The first buyer should see exactly their own new order').toEqual([order]);
  });

  await test.step('2. Switch to the second buyer and inspect their orders and cart.', async () => {
    await api.loginBuyer(otherEmail);
    const savedOrders = await api.getOrders();
    const currentCart = (await api.getCart()).data;
    const lines = (cart: typeof currentCart) => cart?.map(line => ({ lineId: line.lineId, productId: line.product.id, variantId: line.variant.id, quantity: line.quantity }));
    expect(savedOrders.data, 'The second buyer order list should not expose the first buyer order').toEqual(data.expected.otherBuyerOrders);
    expect(lines(currentCart), 'The second buyer cart lines and quantities should remain unchanged').toEqual(lines(otherCart));
  });

  await test.step('3. Return to the first buyer and inspect the order and cart.', async () => {
    await api.loginBuyer(email);
    const savedOrders = await api.getOrders();
    const savedCart = await api.getCart();
    expect(savedOrders.data, 'Switching buyers should preserve the first buyer order').toEqual([data.expected.createdOrder]);
    expect(savedCart.data, 'Only the purchasing buyer cart should be empty').toEqual(data.expected.cart);
  });
});
