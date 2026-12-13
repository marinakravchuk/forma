import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import testData from './API-ORDER-002.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  const email = uniqueEmail(data.preconditions.buyerEmail);
  const buyer = await api.registerBuyer(email);
  await api.addToCart(data.preconditions.cart);
  const product = (await api.products()).find(item => item.id === data.preconditions.cart.productId);
  if (!product) throw new Error('The prepared product is absent from the catalog.');
  const variant = product.variants.find(item => item.id === data.preconditions.cart.variantId);
  if (!variant) throw new Error('The prepared variant is absent from the catalog.');
  const subtotal = product.price * data.preconditions.cart.quantity;
  const shipping = subtotal >= data.expected.standardDelivery.freeFromSubtotal ? data.expected.standardDelivery.free : data.expected.standardDelivery.cost;
  data.expected.result.refundAmount = subtotal + shipping;
  data.expected.result.stock = variant.stock;
  data.expected.message = formatMessage(data.expected.message, { refund: data.expected.result.refundAmount, stock: data.expected.result.stock }, data.expected.locale);
  const created = await api.createOrder(data.preconditions.checkout);
  if (!created.ok) throw new Error(JSON.stringify(created.error));
  data.expected.orderId = created.data.id;
  await api.login(data.preconditions.seller);
});

test('API-ORDER-002 | Cancel an order and restore stock exactly once', { tag: [Tags.API, Tags.ORDER] }, async ({ api, data }) => {
  await test.step('1. Cancel the new order.', async () => {
    const response = await api.changeOrderStatus({ orderId: data.expected.orderId, status: data.input.status });
    const product = (await api.products()).find(item => item.id === data.preconditions.cart.productId);
    const savedOrder = (await api.state()).orders.find(item => item.id === data.expected.orderId);
    const actual = { status: response.status, orderStatus: response.data?.status, paymentStatus: response.data?.paymentStatus, refundAmount: savedOrder?.refundAmount, stock: product?.variants.find(item => item.id === data.preconditions.cart.variantId)?.stock };
    expect(actual, data.expected.message).toEqual(data.expected.result);
  });

  await test.step('2. Repeat the same cancellation.', async () => {
    const before = await api.state();
    const response = await api.changeOrderStatus({ orderId: data.expected.orderId, status: data.input.status });
    const sessionSnapshot = await api.state();
    expect(response.status, 'Repeating cancellation should return HTTP 200.').toBe(data.expected.result.status);
    expect(sessionSnapshot, 'Repeating cancellation should not restore stock or issue a refund twice.').toEqual(before);
  });
});
