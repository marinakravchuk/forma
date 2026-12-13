import { createTest, expect } from '@forma/framework';
import { formatMoney, formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './CART-001.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  await api.state();
  await api.addToCart(data.preconditions.cart);
  const product = (await api.products()).find(item => item.id === data.preconditions.cart.productId);
  if (!product) throw new Error('The prepared product is absent from the catalog.');
  data.expected.display.total = formatMoney(product.price * data.expected.quantity + data.expected.shipping, data.expected.money);
  data.expected.message = formatMessage(data.expected.message, { quantity: data.expected.display.quantity, total: data.expected.display.total }, data.expected.money.locale);
});

test('CART-001 | Update bag quantity and totals immediately', { tag: [Tags.UI, Tags.CART] }, async ({ page, data, cartPage }) => {
  await test.step('Entry point: open bag', async () => {
    await page.goto(Routes.cart);
  });

  await test.step('1. Increase the quantity to two.', async () => {
    await cartPage.increase.click();
    await expect(cartPage.quantity, 'The bag quantity should become two.').toHaveText(data.expected.display.quantity);
  });

  await test.step('2. Verify the updated bag quantity and total.', async () => {
    const actualCart = {
      quantity: await cartPage.quantity.innerText(),
      total: await cartPage.total.innerText(),
    };
    await expect(actualCart, data.expected.message).toEqual(data.expected.display);
  });
});
