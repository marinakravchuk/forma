import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import testData from './API-CHECKOUT-030.data.json' with { type: 'json' };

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
  const variant = product.variants.find(item => item.id === data.preconditions.cart.variantId);
  if (!variant) throw new Error('The prepared product variant is absent from the catalog.');
  data.expected.order.items[0].name = product.name;
  data.expected.order.items[0].sellerId = product.sellerId;
  data.expected.order.items[0].imageKey = product.imageKey;
  data.expected.order.items[0].size = variant.size;
  data.expected.order.items[0].color = variant.color;
  data.expected.order.id = expect.stringMatching(new RegExp(data.expected.idPattern));
  data.expected.order.number = expect.stringMatching(new RegExp(data.expected.numberPattern));
  data.expected.order.createdAt = expect.stringMatching(new RegExp(data.expected.createdAtPattern));
  data.expected.order.userId = buyer.id;
  data.expected.order.customer.name = data.input.order.name;
  data.expected.order.customer.email = email;
  data.expected.order.shipping.name = data.input.order.name;
  data.expected.order.shipping.address = data.input.order.address;
  data.expected.order.shipping.city = data.input.order.city;
  data.expected.order.shipping.postalCode = data.input.order.postalCode;
  data.expected.order.delivery = data.input.order.delivery;
  data.expected.message = formatMessage(data.expected.message, { price: product.price, subtotal: data.expected.order.subtotal, shipping: data.expected.order.shippingCost, total: data.expected.order.total }, data.expected.locale);
  const expectedState = await api.checkoutState();
  data.expected.originalOrders = expectedState.orders;
  data.expected.products = expectedState.products;
  data.expected.carts = expectedState.carts;
  expectedState.carts[buyer.id] = [];
  const inventory = expectedState.products.find(item => item.id === data.preconditions.cart.productId)?.variants.find(item => item.id === data.preconditions.cart.variantId);
  if (!inventory) throw new Error('The inventory reference is absent.');
  inventory.stock -= data.preconditions.cart.quantity;

});

test('API-CHECKOUT-030 | Commit one order when two checkout requests overlap', { tag: [Tags.API, Tags.CHECKOUT] }, async ({ api, data }) => {
  await test.step('1. Submit two checkout requests concurrently.', async () => {
    const responses = await Promise.all(Array.from({ length: data.input.attempts }, () => api.createOrder(data.input.order)));
    const order = responses.find(response => response.ok)?.data;
    data.expected.createdOrder = order;
    data.expected.createdId = order?.id;
    expect(responses.map(response => response.status).sort((a, b) => a - b), 'Two overlapping submissions should return exactly one HTTP 201 and one HTTP 400, regardless of completion order.').toEqual(data.expected.statuses);
    expect(responses.filter(response => !response.ok).map(response => response.error), 'The losing submission should report Add items to your bag first.').toEqual(data.expected.errors);
    expect(order, data.expected.message).toEqual(data.expected.order);
  });

  await test.step('2. Verify a single persisted order and exactly one inventory deduction.', async () => {
    const response = await api.getOrders();
    const actual = await api.checkoutState();
    expect(response.status, 'Reading the buyer order list should return HTTP 200.').toBe(data.expected.ordersStatus);
    expect(response.data, 'The buyer should have exactly the one order returned by the successful concurrent request.').toEqual([data.expected.createdOrder]);
    expect(actual.orders.filter(order => order.id !== data.expected.createdId), 'Concurrent checkout should preserve every pre-existing order.').toEqual(data.expected.originalOrders);
    expect(actual.products, 'Only the purchased variant should lose two units, once; all other inventory fields should remain unchanged.').toEqual(data.expected.products);
    expect(actual.carts, 'Only the purchasing buyer bag should be cleared; every other bag should remain unchanged.').toEqual(data.expected.carts);
  });
});
