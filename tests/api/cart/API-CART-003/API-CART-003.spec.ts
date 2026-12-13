import { createTest, expect } from '@forma/framework/api-test';
import { Tags } from '@forma/framework/constants';
import testData from './API-CART-003.data.json' with { type: 'json' };

const test = createTest(testData);

test('API-CART-003 | Change quantity and remove a cart line', { tag: [Tags.API, Tags.CART] }, async ({ api, data }) => {
  await api.state();
  await api.addToCart(data.preconditions.cart);

  await test.step('1. Change the quantity to three.', async () => {
    const response = await api.changeCartQuantity(data.input.increase);
    expect({ status: response.status, quantity: response.data?.[0]?.quantity }, 'The bag quantity should become three with HTTP 200.').toEqual({ status: data.expected.status, quantity: data.expected.quantity });
  });

  await test.step('2. Remove the line by setting its quantity to zero.', async () => {
    const response = await api.changeCartQuantity(data.input.remove);
    const savedCart = await api.getCart();
    expect({ status: response.status, lines: response.data }, 'Removing the final line should return HTTP 200 and an empty bag.').toEqual({ status: data.expected.status, lines: data.expected.empty });
    expect(savedCart.data, 'The saved bag should remain empty.').toEqual(data.expected.empty);
  });
});
