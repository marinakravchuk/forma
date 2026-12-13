import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './SELLER-003.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  await api.registerSeller(uniqueEmail(data.preconditions.sellerEmail));
  await api.createProduct(data.preconditions.product);
});

test('SELLER-003 | Archive a product and inspect the archive', { tag: [Tags.UI, Tags.SELLER] }, async ({ page, data, sellerPage, shopPage }) => {
  await test.step('Entry point: open seller products', async () => {
    await page.goto(Routes.sellerProducts);
  });

  await test.step('1. Archive Coverage Tee.', async () => {
    await sellerPage.archive.click();
    await expect(shopPage.notification, 'The dashboard should display Product archived. You can restore it later.').toHaveText(data.expected.notification);
    await expect(sellerPage.productNames, 'The active product list should be empty after archiving its only product.').toHaveText(data.expected.empty);
  });

  await test.step('2. Open archived products.', async () => {
    await sellerPage.archived.click();
    await expect(sellerPage.productStatuses, 'The archived product should display status Archived.').toHaveText(data.expected.statuses);
  });

  await test.step('3. Inspect the archived product name and status.', async () => {
    const actualArchive = {
      names: await sellerPage.productNames.allInnerTexts(),
      statuses: await sellerPage.productStatuses.allInnerTexts(),
    };
    await expect(actualArchive, 'The archive should contain Coverage Tee with status Archived.').toEqual({ names: data.expected.names, statuses: data.expected.statuses });
  });
});
