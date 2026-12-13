import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { formatMoney, formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './E2E-SELLER-001.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  const sellerEmail = uniqueEmail(data.preconditions.sellerEmail);
  const seller = await api.registerSeller(sellerEmail);
  const product = await api.createProduct(data.preconditions.product);
  const catalog = await api.products();
  const reference = catalog.find(item => item.id === product.id);
  if (!reference) throw new Error('The prepared product is absent from the catalog.');
  await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.addToCart({ productId: product.id, variantId: product.variants[0].id, quantity: data.preconditions.quantity });
  const created = await api.createOrder(data.preconditions.checkout);
  if (!created.ok) throw new Error(JSON.stringify(created.error));
  await api.loginSeller(sellerEmail);
  const orders = (await api.state()).orders.filter(order => order.items.some(item => item.sellerId === seller.sellerId));
  const activeProducts = catalog.filter(item => item.sellerId === seller.sellerId).length;
  const subtotal = formatMoney(reference.price * data.preconditions.quantity, data.expected.money);
  data.expected.orderId = created.data.id;
  data.expected.orderNumbers = orders.map(order => order.number);
  data.expected.orderCount = formatMessage(data.expected.orderCount, { count: orders.length }, data.expected.money.locale);
  data.expected.details.subtotal = subtotal;
  data.expected.stats.metrics[0] = subtotal;
  data.expected.stats.metrics[1] = String(orders.length);
  data.expected.stats.metrics[2] = subtotal;
  data.expected.stats.metrics[3] = String(activeProducts);
  data.expected.stats.name[0] = reference.name;
  data.expected.stats.units[0] = formatMessage(data.expected.stats.units[0], { quantity: data.preconditions.quantity }, data.expected.money.locale);
  data.expected.stats.revenue = subtotal;
  data.expected.stats.orderNumbers = orders.map(order => order.number);
  data.expected.messages.details = formatMessage(data.expected.messages.details, { subtotal }, data.expected.money.locale);
  data.expected.messages.stats = formatMessage(data.expected.messages.stats, { subtotal, orders: orders.length, products: activeProducts, quantity: data.preconditions.quantity, name: reference.name }, data.expected.money.locale);
});

test('E2E-SELLER-001 | Fulfil a new order and review the completed sale', { tag: [Tags.E2E, Tags.SELLER] }, async ({ page, data, sellerPage, shopPage }) => {
  await test.step('Entry point: open seller overview', async () => {
    await page.goto(Routes.sellerOverview);
  });

  await test.step('1. Open orders and identify the new purchase.', async () => {
    await sellerPage.ordersTab.click();
    await expect(sellerPage.orderNumbers, 'The order list should contain exactly the prepared purchase.').toHaveText(data.expected.orderNumbers);
    await expect(sellerPage.orderCount, 'The order list should contain one order.').toHaveText(data.expected.orderCount);
    await expect(sellerPage.orderStatus(data.expected.orderId), 'The prepared order should have status New.').toHaveValue(data.expected.newStatus);
  });

  await test.step('2. Inspect delivery, payment and the shop subtotal.', async () => {
    await sellerPage.expandOrder(data.expected.orderId).click();
    const actual = { recipient: await sellerPage.orderRecipient(data.expected.orderId).innerText(), address: await sellerPage.orderAddress(data.expected.orderId).innerText(), payment: await sellerPage.orderPayment(data.expected.orderId).innerText(), subtotal: await sellerPage.orderAmount(data.expected.orderId).innerText() };
    await expect(actual, data.expected.messages.details).toEqual(data.expected.details);
  });

  await test.step('3. Process the new order.', async () => {
    const transition = data.expected.transitions[0];
    await sellerPage.orderStatus(data.expected.orderId).selectOption(data.input.statuses[0]);
    await expect(sellerPage.orderStatus(data.expected.orderId), transition.message).toHaveValue(transition.status);
    await expect(sellerPage.orderOptions(data.expected.orderId), transition.message).toHaveText(transition.options);
    await expect(shopPage.notification, 'Processing should display Order status updated.').toHaveText(data.expected.notification);
  });

  await test.step('4. Ship the processed order.', async () => {
    const transition = data.expected.transitions[1];
    await sellerPage.orderStatus(data.expected.orderId).selectOption(data.input.statuses[1]);
    await expect(sellerPage.orderStatus(data.expected.orderId), transition.message).toHaveValue(transition.status);
    await expect(sellerPage.orderOptions(data.expected.orderId), transition.message).toHaveText(transition.options);
    await expect(shopPage.notification, 'Shipping should display Order status updated.').toHaveText(data.expected.notification);
  });

  await test.step('5. Mark the shipped order as delivered.', async () => {
    const transition = data.expected.transitions[2];
    await sellerPage.orderStatus(data.expected.orderId).selectOption(data.input.statuses[2]);
    await expect(sellerPage.orderStatus(data.expected.orderId), transition.message).toHaveValue(transition.status);
    await expect(sellerPage.orderOptions(data.expected.orderId), transition.message).toHaveText(transition.options);
    await expect(shopPage.notification, 'Delivery should display Order status updated.').toHaveText(data.expected.notification);
    await expect(sellerPage.orderStatus(data.expected.orderId), 'The delivered order status should be locked.').toBeDisabled();
  });

  await test.step('6. Return to the overview and locate the delivered order.', async () => {
    await sellerPage.overviewTab.click();
    await expect(sellerPage.heading, 'The dashboard should display Shop overview.').toHaveText(data.expected.overviewHeading);
    await expect(sellerPage.orderBadge(data.expected.orderId), 'The recent order should display Delivered.').toHaveText(data.expected.deliveredLabel);
  });

  await test.step('7. Verify the updated sales metrics.', async () => {
    const actual = { metrics: await Promise.all(data.expected.stats.metrics.map((_, index) => sellerPage.metric(index).innerText())), name: await sellerPage.topProductNames.allInnerTexts(), units: await sellerPage.topProductUnits.allInnerTexts(), revenue: await sellerPage.topProductRevenue.innerText(), orderNumbers: await sellerPage.orderNumbers.allInnerTexts(), orderStatus: await sellerPage.orderBadge(data.expected.orderId).innerText() };
    await expect(actual, data.expected.messages.stats).toEqual(data.expected.stats);
  });
});
