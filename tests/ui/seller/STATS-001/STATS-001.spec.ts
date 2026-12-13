import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './STATS-001.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  await api.registerSeller(uniqueEmail(data.preconditions.sellerEmail));
});

test('STATS-001 | Show empty statistics for a new shop', { tag: [Tags.UI, Tags.SELLER] }, async ({ page, data, sellerPage }) => {
  await test.step('Entry point: open seller overview', async () => {
    await page.goto(Routes.sellerOverview);
  });

  await test.step('1. Inspect the new shop statistics.', async () => {
    const actual = { metrics: await Promise.all(data.expected.metrics.map((_, index) => sellerPage.metric(index).innerText())), notes: await Promise.all(data.expected.notes.map((_, index) => sellerPage.metricNote(index).innerText())), empty: await sellerPage.noSales.innerText(), topCount: await sellerPage.topProducts.count() };
    await expect(actual, 'A new shop should show revenue €0, zero orders, average €0, zero active products, zero items/customers, No sales yet. and no bestselling products.').toEqual(data.expected);
  });
});
