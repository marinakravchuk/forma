import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import testData from './API-ORDER-005.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  const email = uniqueEmail(data.preconditions.buyerEmail);
  const buyer = await api.registerBuyer(email);
  await api.addToCart(data.preconditions.cart);
  const product = (await api.products()).find(item => item.id === data.preconditions.cart.productId);
  if (!product) throw new Error('The prepared product is absent from the catalog.');
  const other = (await api.products()).find(item => item.id === data.preconditions.otherCart.productId);
  if (!other) throw new Error('The second prepared product is absent from the catalog.');
  const variant = other.variants.find(item => item.id === data.preconditions.otherCart.variantId);
  if (!variant) throw new Error('The second prepared variant is absent from the catalog.');
  data.expected.partial.refundAmount = product.price * data.preconditions.cart.quantity;
  const subtotal = data.expected.partial.refundAmount + other.price * data.preconditions.otherCart.quantity;
  const shipping = subtotal >= data.expected.standardDelivery.freeFromSubtotal ? data.expected.standardDelivery.free : data.expected.standardDelivery.cost;
  data.expected.full.refundAmount = subtotal + shipping;
  data.expected.remainingOtherStock = variant.stock - data.preconditions.otherCart.quantity;
  data.expected.messages.partial = formatMessage(data.expected.messages.partial, { refund: data.expected.partial.refundAmount }, data.expected.locale);
  data.expected.messages.full = formatMessage(data.expected.messages.full, { refund: data.expected.full.refundAmount }, data.expected.locale);
  data.expected.messages.stock = formatMessage(data.expected.messages.stock, { stock: data.expected.remainingOtherStock }, data.expected.locale);
  await api.addToCart(data.preconditions.otherCart);
  const created = await api.createOrder(data.preconditions.checkout);
  if (!created.ok) throw new Error(JSON.stringify(created.error));
  data.expected.orderId = created.data.id;
  await api.login(data.preconditions.seller);
});

test('API-ORDER-005 | Refund a multi-shop order separately for each seller', { tag: [Tags.API, Tags.ORDER] }, async ({ api, data }) => {
  await test.step('1. Cancel only the MONO part of the order.', async () => {
    const response = await api.changeOrderStatus({ orderId: data.expected.orderId, status: data.input.status });
    const state = await api.state();
    const saved = state.orders.find(item => item.id === data.expected.orderId);
    expect(response.status, 'Cancelling the MONO part should return HTTP 200.').toBe(data.expected.status);
    expect({ status: saved?.status, paymentStatus: saved?.paymentStatus, refundAmount: saved?.refundAmount }, data.expected.messages.partial).toEqual(data.expected.partial);
    expect(state.products.find(item => item.id === data.preconditions.otherCart.productId)?.variants.find(item => item.id === data.preconditions.otherCart.variantId)?.stock, data.expected.messages.stock).toBe(data.expected.remainingOtherStock);
  });

  await test.step('2. Cancel the remaining STUDIO 04 part.', async () => {
    await api.login(data.preconditions.otherSeller);
    const response = await api.changeOrderStatus({ orderId: data.expected.orderId, status: data.input.status });
    const saved = (await api.state()).orders.find(item => item.id === data.expected.orderId);
    expect(response.status, 'Cancelling the remaining part should return HTTP 200.').toBe(data.expected.status);
    expect({ status: saved?.status, paymentStatus: saved?.paymentStatus, refundAmount: saved?.refundAmount }, data.expected.messages.full).toEqual(data.expected.full);
  });
});
