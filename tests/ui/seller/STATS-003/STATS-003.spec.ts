import { createTest, expect } from '@forma/framework';
import { formatMoney, formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './STATS-003.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data, page }) => {
  await api.state();
  const seller = await api.login(data.preconditions.seller);
  if (!seller.sellerId) throw new Error('The prepared account has no seller shop.');
  const sellerId = seller.sellerId;
  const state = await api.state();
  const now = new Date(state.seededAt);
  await page.clock.setFixedTime(now);
  for (const period of data.expected.periods) {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - period.days + 1);
    const orders = state.orders.filter(order => order.items.some(item => item.sellerId === sellerId) && order.sellerStatuses[sellerId] !== data.preconditions.excludedStatus && new Date(order.createdAt) >= start && new Date(order.createdAt) <= now);
    const revenue = orders.flatMap(order => order.items).filter(item => item.sellerId === sellerId).reduce((sum, item) => sum + item.price * item.quantity, 0);
    period.metrics[0] = formatMoney(revenue, data.expected.money);
    period.metrics[1] = String(orders.length);
    period.metrics[2] = formatMoney(orders.length ? Math.round(revenue / orders.length) : 0, data.expected.money);
    period.metrics[3] = String(state.products.filter(product => product.sellerId === sellerId && product.active).length);
    period.message = formatMessage(data.expected.messageTemplate, { period: period.label, revenue: period.metrics[0], orders: period.metrics[1], average: period.metrics[2], products: period.metrics[3] }, data.expected.money.locale);
  }
});

test('STATS-003 | Recalculate statistics for every reporting period', { tag: [Tags.UI, Tags.SELLER] }, async ({ page, data, sellerPage }) => {
  await test.step('Entry point: open seller overview', async () => {
    await page.goto(Routes.sellerOverview);
  });

  await test.step('1. Select week statistics.', async () => {
    const period = data.expected.periods[0];
    await sellerPage.period.selectOption(period.value);
    await expect(sellerPage.salesPeriod, `The selected period should display ${period.label}.`).toHaveText(period.label);
  });

  await test.step('2. Check the metrics for the selected period.', async () => {
    const period = data.expected.periods[0];
    const actual = await Promise.all(period.metrics.map((_, index) => sellerPage.metric(index).innerText()));
    await expect(actual, period.message).toEqual(period.metrics);
  });

  await test.step('3. Select month statistics.', async () => {
    const period = data.expected.periods[1];
    await sellerPage.period.selectOption(period.value);
    await expect(sellerPage.salesPeriod, `The selected period should display ${period.label}.`).toHaveText(period.label);
  });

  await test.step('4. Check the metrics for the selected period.', async () => {
    const period = data.expected.periods[1];
    const actual = await Promise.all(period.metrics.map((_, index) => sellerPage.metric(index).innerText()));
    await expect(actual, period.message).toEqual(period.metrics);
  });

  await test.step('5. Select quarter statistics.', async () => {
    const period = data.expected.periods[2];
    await sellerPage.period.selectOption(period.value);
    await expect(sellerPage.salesPeriod, `The selected period should display ${period.label}.`).toHaveText(period.label);
  });

  await test.step('6. Check the metrics for the selected period.', async () => {
    const period = data.expected.periods[2];
    const actual = await Promise.all(period.metrics.map((_, index) => sellerPage.metric(index).innerText()));
    await expect(actual, period.message).toEqual(period.metrics);
  });

  await test.step('7. Select all statistics.', async () => {
    const period = data.expected.periods[3];
    await sellerPage.period.selectOption(period.value);
    await expect(sellerPage.salesPeriod, `The selected period should display ${period.label}.`).toHaveText(period.label);
  });

  await test.step('8. Check the metrics for the selected period.', async () => {
    const period = data.expected.periods[3];
    const actual = await Promise.all(period.metrics.map((_, index) => sellerPage.metric(index).innerText()));
    await expect(actual, period.message).toEqual(period.metrics);
  });
});
