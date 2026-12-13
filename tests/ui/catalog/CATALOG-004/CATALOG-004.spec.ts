import { createTest, expect } from '@forma/framework';
import { formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './CATALOG-004.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  const state = await api.state();
  const products = await api.products();
  const shops = new Map(state.sellers.map(seller => [seller.id, seller.name]));
  const query = data.input.query.trim().toLocaleLowerCase(data.expected.locale);
  const matching = products.filter(product => [product.name, product.description, shops.get(product.sellerId) ?? ''].join(' ').toLocaleLowerCase(data.expected.locale).includes(query));
  data.expected.products = matching.map(product => product.name);
  data.expected.countText = formatMessage(data.expected.countText, { count: matching.length }, data.expected.locale);
  data.expected.countMessage = formatMessage(data.expected.countMessage, { countText: data.expected.countText }, data.expected.locale);
  data.expected.message = formatMessage(data.expected.message, { query: data.input.query, products: data.expected.products.join(', ') || data.expected.emptyProductsText, countText: data.expected.countText }, data.expected.locale);
});

test('CATALOG-004 | Show an empty search result', { tag: [Tags.UI, Tags.CATALOG] }, async ({ page, data, shopPage, catalogPage }) => {
  await test.step('Entry point: open collection', async () => {
    await page.goto(Routes.catalog);
  });

  await test.step('1. Search for the requested product.', async () => {
    await shopPage.searchToggle.click();
    await shopPage.searchInput.fill(data.input.query);
    await shopPage.searchSubmit.click();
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
