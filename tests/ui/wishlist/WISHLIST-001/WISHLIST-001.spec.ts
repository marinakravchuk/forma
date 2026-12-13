import { createTest, expect } from '@forma/framework';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './WISHLIST-001.data.json' with { type: 'json' };

const test = createTest(testData);

test('WISHLIST-001 | Save and remove a favourite immediately', { tag: [Tags.UI, Tags.WISHLIST] }, async ({ page, data, productPage, shopPage }) => {
  await test.step('Entry point: open Core Tee', async () => {
    await page.goto(Routes.product(data.input.productId));
  });

  await test.step('1. Save Core Tee to favourites.', async () => {
    await productPage.favourite.click();
    await expect(shopPage.notification, 'The latest notification should read Saved to favourites.').toHaveText(data.expected.saved.notification);
  });

  await test.step('2. Inspect the saved product and the header count.', async () => {
    const actual = { notification: await shopPage.notification.innerText(), pressed: await productPage.favourite.getAttribute('aria-pressed'), header: await shopPage.wishlist.getAttribute('aria-label') };
    await expect(actual, 'Core Tee should be selected, Saved to favourites should appear, and the header should show one favourite.').toEqual(data.expected.saved);
  });

  await test.step('3. Remove Core Tee from favourites.', async () => {
    await productPage.favourite.click();
    await expect(shopPage.notification, 'The latest notification should read Removed from favourites.').toHaveText(data.expected.removed.notification);
  });

  await test.step('4. Inspect the removed product and the header count.', async () => {
    const actual = { notification: await shopPage.notification.innerText(), pressed: await productPage.favourite.getAttribute('aria-pressed'), header: await shopPage.wishlist.getAttribute('aria-label') };
    await expect(actual, 'Core Tee should be unselected, Removed from favourites should appear, and the header should have no favourite count.').toEqual(data.expected.removed);
  });
});
