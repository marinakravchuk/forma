import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import testData from './API-CHECKOUT-002.data.json' with { type: 'json' };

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
});

test('API-CHECKOUT-002 | Create and persist a complete standard-delivery order', {
  tag: [Tags.API, Tags.CHECKOUT],
}, async ({ api, data }) => {
  await test.step('1. Create an order and verify the full order contract.', async () => {
    const { status, data: order, headers } = await api.createOrder(data.input.order);
    data.expected.createdOrder = order;
    expect(status, 'Valid standard-delivery checkout should return HTTP 201').toBe(data.expected.createStatus);
    expect(headers['content-type'], 'Checkout should return a JSON response').toContain(data.expected.contentType);
    expect(order, data.expected.message).toEqual(data.expected.order);
    expect(Number.isFinite(Date.parse(String(order?.createdAt))), 'The order creation timestamp should be a valid date').toBeTruthy();
  });

  await test.step('2. Retrieve orders and verify the complete order was persisted.', async () => {
    const response = await api.getOrders();
    expect(response.status, 'Retrieving the buyer orders should return HTTP 200').toBe(data.expected.ordersStatus);
    expect(response.data, 'The buyer should have exactly the complete order returned by checkout').toEqual([data.expected.createdOrder]);
  });
});
