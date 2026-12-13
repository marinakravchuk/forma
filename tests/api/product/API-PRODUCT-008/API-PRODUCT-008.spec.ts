import { createTest, expect } from '@forma/framework/api-test';
import { uniqueEmail } from '@forma/framework/data';
import { formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import testData from './API-PRODUCT-008.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
    await api.addToCart(data.preconditions.cart);
    const created = await api.createOrder(data.preconditions.checkout);
    if (!created.ok) throw new Error(JSON.stringify(created.error));
    const order = created.data;
    await api.login(data.preconditions.seller);
  data.expected.orderId = order.id;
  data.expected.originalOrder = order;
  data.expected.message = formatMessage(data.expected.message, { name: order.items[0].name, price: order.items[0].price }, data.expected.locale);
});

test('API-PRODUCT-008 | Preserve purchased item snapshots after catalog edits', { tag: [Tags.API, Tags.PRODUCT] }, async ({ api, data }) => {
  await test.step('1. Change the purchased product name and price.', async () => {
    const response = await api.saveProduct(data.input);
    const saved = (await api.state()).orders.find(item => item.id === data.expected.orderId);
    expect(response.status, 'The seller product update should return HTTP 200.').toBe(data.expected.status);
    expect(saved, data.expected.message).toEqual(data.expected.originalOrder);
  });
});
