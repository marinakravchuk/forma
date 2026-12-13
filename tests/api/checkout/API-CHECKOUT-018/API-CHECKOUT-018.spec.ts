import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import testData from './API-CHECKOUT-018.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  const email = uniqueEmail(data.preconditions.buyerEmail);
  const buyer = await api.registerBuyer(email);
  await api.addToCart(data.preconditions.cart);
  const product = (await api.products()).find(item => item.id === data.preconditions.cart.productId);
  if (!product) throw new Error('The prepared product is absent from the catalog.');
  data.expected.order.subtotal = product.price * data.preconditions.cart.quantity;
  data.expected.order.shippingCost = data.expected.order.subtotal >= data.expected.standardDelivery.freeFromSubtotal ? data.expected.standardDelivery.free : data.expected.standardDelivery.cost;
  data.expected.order.total = data.expected.order.subtotal + data.expected.order.shippingCost;
  data.expected.order.items[0].price = product.price;
  data.expected.message = formatMessage(data.expected.message, { price: product.price, subtotal: data.expected.order.subtotal, shipping: data.expected.order.shippingCost, total: data.expected.order.total }, data.expected.locale);
});

test('API-CHECKOUT-018 | Ignore client-supplied prices and totals during checkout', {
  tag: [Tags.API, Tags.CHECKOUT],
}, async ({ api, data }) => {
  await test.step('1. Submit tampered amounts and verify server-owned prices and quantities.', async () => {
    const { status, data: order } = await api.createOrder(data.input.order);
    const savedOrders = await api.getOrders();
    expect(status, 'Checkout should ignore unsupported client pricing fields and return HTTP 201').toBe(data.expected.status);
    expect(order, data.expected.message).toMatchObject(data.expected.order);
    expect(savedOrders.data, 'Only the server-calculated order should be persisted').toEqual([order]);
  });
});
