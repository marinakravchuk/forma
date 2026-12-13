import { createTest, expect } from '@forma/framework';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './CART-003.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  await api.state();
  await api.addToCart(data.preconditions.cart);
});

test('CART-003 | Change a product variant in the bag', { tag: [Tags.UI, Tags.CART] }, async ({ page, data, cartPage, shopPage }) => {
  await test.step('Entry point: open bag', async () => {
    await page.goto(Routes.cart);
  });

  await test.step('1. Change Core Tee from size M to L.', async () => {
    await cartPage.size.selectOption(data.input.size);
    const actual = { notification: await shopPage.notification.innerText(), size: await cartPage.size.inputValue(), colour: await cartPage.colour.inputValue(), quantity: await cartPage.quantity.innerText() };
    await expect(actual, 'The bag should show one White L Core Tee and Selected option: L / White.').toEqual(data.expected);
  });
});
