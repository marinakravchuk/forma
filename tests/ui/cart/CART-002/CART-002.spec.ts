import { createTest, expect } from '@forma/framework';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './CART-002.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  await api.state();
  await api.addToCart(data.preconditions.cart);
});

test('CART-002 | Remove the final bag item immediately', { tag: [Tags.UI, Tags.CART] }, async ({ page, data, cartPage, shopPage }) => {
  await test.step('Entry point: open bag', async () => {
    await page.goto(Routes.cart);
  });

  await test.step('1. Remove Core Tee from the bag.', async () => {
    await cartPage.remove.click();
    await expect(shopPage.emptyTitle, 'The page should show Your bag is empty.').toHaveText(data.expected.empty);
    await expect(shopPage.bag, 'The header bag counter should be zero.').toHaveAttribute('aria-label', data.expected.bagLabel);
  });
});
