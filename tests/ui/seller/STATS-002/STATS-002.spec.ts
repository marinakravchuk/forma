import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { formatMoney, formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './STATS-002.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  const sellerEmail = uniqueEmail(data.preconditions.sellerEmail);
  await api.registerSeller(sellerEmail);
  const product = await api.createProduct(data.preconditions.product);
  await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.addToCart({ productId: product.id, variantId: product.variants[0].id, quantity: data.preconditions.quantity });
  const response = await api.createOrder(data.preconditions.checkout);
  if (!response.ok) throw new Error(JSON.stringify(response.error));
  data.expected.orderId = response.data.id;
  await api.loginSeller(sellerEmail);
  const catalogProduct = (await api.products()).find(item => item.id === product.id);
  if (!catalogProduct) throw new Error('The prepared product is absent from the catalog.');
  await api.loginBuyer(response.data.customer.email);
  await api.addToCart({ productId: product.id, variantId: product.variants[0].id, quantity: data.preconditions.cancelledQuantity });
  const cancelled = await api.createOrder(data.preconditions.checkout);
  if (!cancelled.ok) throw new Error(JSON.stringify(cancelled.error));
  await api.loginSeller(sellerEmail);
  const changed = await api.changeOrderStatus({ orderId: cancelled.data.id, status: data.preconditions.cancelledStatus });
  if (!changed.ok) throw new Error(JSON.stringify(changed.error));
  data.expected.display.metrics[0] = formatMoney(catalogProduct.price * data.preconditions.quantity, data.expected.money);
  data.expected.display.metrics[2] = data.expected.display.metrics[0];
  data.expected.display.topRevenue = data.expected.display.metrics[0];
  data.expected.display.chartRevenue[0] = data.expected.display.metrics[0];
  data.expected.message = formatMessage(data.expected.message, { revenue: data.expected.display.metrics[0] }, data.expected.money.locale);
});

test('STATS-002 | Exclude cancelled orders and shipping from shop revenue', { tag: [Tags.UI, Tags.SELLER, Tags.SCREENSHOTS] }, async ({ page, data, sellerPage }) => {
  await test.step('Entry point: open seller overview', async () => {
    await page.goto(Routes.sellerOverview);
  });

  await test.step('1. Inspect revenue, orders and the bestselling product.', async () => {
    const actual = { metrics: await Promise.all(data.expected.display.metrics.map((_, index) => sellerPage.metric(index).innerText())), notes: await Promise.all(data.expected.display.notes.map((_, index) => sellerPage.metricNote(index).innerText())), topName: await sellerPage.topProductNames.allInnerTexts(), topUnits: await sellerPage.topProductUnits.allInnerTexts(), topRevenue: await sellerPage.topProductRevenue.innerText(), chartRevenue: (await sellerPage.revenueTitles.allTextContents()).map(title => title.slice(title.lastIndexOf(': ') + 2)).filter(value => value !== data.expected.zeroRevenue) };
    await expect(actual, data.expected.message).toEqual(data.expected.display);
  });
});
