import { createTest, expect } from '@forma/framework';
import { formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './CATALOG-003.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  await api.state();
  const products = await api.products();
  if (new Set(products.map(product => product.price)).size < 2) throw new Error('Price sorting requires products with at least two distinct prices.');
  data.expected.ascending = products.slice().sort((first, second) => first.price - second.price).map(product => product.name);
  data.expected.descending = products.slice().sort((first, second) => second.price - first.price).map(product => product.name);
  data.expected.messages.ascending = formatMessage(data.expected.messages.ascending, { products: data.expected.ascending.join(', ') }, data.expected.locale);
  data.expected.messages.descending = formatMessage(data.expected.messages.descending, { products: data.expected.descending.join(', ') }, data.expected.locale);
});

test('CATALOG-003 | Sort products by price in both directions', { tag: [Tags.UI, Tags.CATALOG] }, async ({ page, data, catalogPage }) => {
  await test.step('Entry point: open collection', async () => {
    await page.goto(Routes.catalog);
  });

  await test.step('1. Sort the collection from lowest to highest price.', async () => {
    await catalogPage.sort.selectOption(data.input.ascending);
    await expect(catalogPage.productNames, data.expected.messages.ascending).toHaveText(data.expected.ascending);
  });

  await test.step('2. Sort the collection from highest to lowest price.', async () => {
    await catalogPage.sort.selectOption(data.input.descending);
    await expect(catalogPage.productNames, data.expected.messages.descending).toHaveText(data.expected.descending);
  });
});
