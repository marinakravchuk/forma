import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import testData from './API-CHECKOUT-014.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  const email = uniqueEmail(data.preconditions.buyerEmail);
  const buyer = await api.registerBuyer(email);
  await api.addToCart(data.preconditions.cart);
  const product = (await api.products()).find(item => item.id === data.preconditions.cart.productId);
  if (!product) throw new Error('The prepared product is absent from the catalog.');
  data.expected.order.subtotal = product.price * data.preconditions.cart.quantity;
  data.expected.order.total = data.expected.order.subtotal + data.expected.order.shippingCost;
  data.expected.order.shipping.name = data.input.order.name;
  data.expected.order.delivery = data.input.order.delivery;
  data.expected.message = formatMessage(data.expected.message, { price: product.price, subtotal: data.expected.order.subtotal, shipping: data.expected.order.shippingCost, total: data.expected.order.total }, data.expected.locale);
});

test('API-CHECKOUT-014 | Create a pickup order without shipping charges or address', {
  tag: [Tags.API, Tags.CHECKOUT],
}, async ({ api, data }) => {
  await test.step('1. Create a pickup order and verify free delivery without an address.', async () => {
    const { status, data: order } = await api.createOrder(data.input.order);
    expect(status, 'Pickup checkout without address fields should return HTTP 201').toBe(data.expected.status);
    expect(order, data.expected.message).toMatchObject(data.expected.order);
  });
});
