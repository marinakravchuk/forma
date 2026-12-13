import { createTest, expect } from '@forma/framework';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './PRODUCT-001.data.json' with { type: 'json' };

const test = createTest(testData);

test('PRODUCT-001 | Add a selected size and colour to the bag', { tag: [Tags.UI, Tags.PRODUCT, Tags.SCREENSHOTS] }, async ({ page, data, productPage, cartPage, shopPage }) => {
  await test.step('Entry point: open Core Tee', async () => {
    await page.goto(Routes.product(data.input.productId));
  });

  await test.step('1. Choose Black L and add the product to the bag.', async () => {
    await productPage.colour(data.input.colour).click();
    await productPage.size(data.input.size).click();
    await productPage.addToBag.click();
    const actual = { notification: await shopPage.dialogNotification.innerText(), name: await cartPage.name.innerText(), colour: await cartPage.colour.inputValue(), size: await cartPage.size.inputValue(), quantity: await cartPage.quantity.innerText() };
    await expect(actual, 'The bag should show one Black L Core Tee and the notification Added to bag.').toEqual(data.expected);
  });
});
