import { formatMessage } from '@forma/framework/format';
import testData from './CATALOG-001.data.json' with { type: 'json' };
import { createTest, expect } from '@forma/framework';
import { Routes } from '@forma/framework/routes';
import { Tags } from '@forma/framework/constants';

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  await api.state();
  const products = await api.products();
  const filtered = products.filter(product => product.category === data.input.category);
  data.expected.products = filtered.map(product => product.name);
  data.expected.countText = formatMessage(data.expected.countText, { count: filtered.length }, data.expected.locale);
  data.expected.countMessage = formatMessage(data.expected.countMessage, { countText: data.expected.countText }, data.expected.locale);
  data.expected.message = formatMessage(data.expected.message, { category: data.input.category, products: data.expected.products.join(', '), countText: data.expected.countText }, data.expected.locale);
});

test('CATALOG-001 | Filter the collection by category', {
  tag: [Tags.UI, Tags.SMOKE, Tags.CATALOG],
}, async ({ page, catalogPage, data }) => {
  await test.step('Entry point: open collection', async () => {
    await page.goto(Routes.catalog);
  });

  await test.step('1. Select the Trousers category.', async () => {
    await catalogPage.category(data.input.categoryId).click();
    await expect(catalogPage.count, data.expected.countMessage).toHaveText(data.expected.countText);
  });

  await test.step('2. Compare the displayed products and count with the catalog.', async () => {
    const actualCatalog = {
      products: await catalogPage.productNames.allInnerTexts(),
      countText: await catalogPage.count.innerText(),
    };
    await expect(actualCatalog, data.expected.message).toEqual({ products: data.expected.products, countText: data.expected.countText });
  });
});
