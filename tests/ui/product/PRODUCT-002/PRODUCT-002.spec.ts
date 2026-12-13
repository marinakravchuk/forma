import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './PRODUCT-002.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  await api.registerSeller(uniqueEmail(data.preconditions.sellerEmail));
  const product = await api.createProduct(data.preconditions.product);
  data.expected.productId = product.id;
});

test('PRODUCT-002 | Disable purchasing an out-of-stock product', { tag: [Tags.UI, Tags.PRODUCT] }, async ({ page, data, productPage }) => {
  await test.step('Entry point: open the out-of-stock product', async () => {
    await page.goto(Routes.product(data.expected.productId));
  });

  await test.step('1. Inspect purchase availability.', async () => {
    const stock = await productPage.stock.innerText();
    await expect(stock, 'The product should display This option is sold out.').toBe(data.expected.stock);
    await expect(productPage.size(data.expected.size), 'Size M should be disabled because its stock is zero.').toBeDisabled();
    await expect(productPage.addToBag, 'Add to bag should be disabled for the out-of-stock product.').toBeDisabled();
  });
});
