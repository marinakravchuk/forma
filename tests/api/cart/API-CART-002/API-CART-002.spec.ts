import { createTest, expect } from '@forma/framework/api-test';
import { Tags } from '@forma/framework/constants';
import testData from './API-CART-002.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-CART-002 | Keep different variants in separate cart lines', { tag: [Tags.API, Tags.CART] }, async ({ api, data }) => {
  await api.state();
  await api.addToCart(data.preconditions.cart);

  await test.step('1. Add the selected product variant to the bag.', async () => {
    const response = await api.addCartItem(data.input);
    const actual = { status: response.status, lines: response.data?.map(item => ({ lineId: item.lineId, quantity: item.quantity })) };
    const savedCart = await api.getCart();
    expect(actual, 'The bag should contain p2:p2-1-m and p2:p2-2-m lines, each with quantity one, and HTTP 200.').toEqual(data.expected);
    expect(savedCart.data, 'Reading the bag should return the same lines as the successful addition.').toEqual(response.data);
  });
});
