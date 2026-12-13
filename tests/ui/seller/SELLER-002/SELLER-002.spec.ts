import { formatMoney, formatMessage } from '@forma/framework/format';
import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './SELLER-002.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  await api.registerSeller(uniqueEmail(data.preconditions.sellerEmail));
  const reference = (await api.products()).find(product => product.id === data.preconditions.referenceProductId);
  if (!reference) throw new Error('The reference product is absent from the catalog.');
  data.input.price = String(reference.price / 100);
  data.expected.display.prices[0] = formatMoney(reference.price, data.expected.money);
  data.expected.message = formatMessage(data.expected.message, { name: data.expected.display.names[0], price: data.expected.display.prices[0], notification: data.expected.display.notification }, data.expected.money.locale);
  await api.createProduct(data.preconditions.product);
});

test('SELLER-002 | Save product edits without reloading', { tag: [Tags.UI, Tags.SELLER] }, async ({ page, data, sellerPage, shopPage }) => {
  await test.step('Entry point: open seller products', async () => {
    await page.goto(Routes.sellerProducts);
  });

  await test.step('1. Edit the product name and price, then save.', async () => {
    await sellerPage.edit.click();
    await sellerPage.name.fill(data.input.name);
    await sellerPage.price.fill(data.input.price);
    await sellerPage.save.click();
    const actual = { notification: await shopPage.notification.innerText(), names: await sellerPage.productNames.allInnerTexts(), prices: await sellerPage.productPrices.allInnerTexts(), statuses: await sellerPage.productStatuses.allInnerTexts() };
    await expect(actual, data.expected.message).toEqual(data.expected.display);
  });
});
