import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { formatMoney, formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './CHECKOUT-002.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.addToCart(data.preconditions.cart);
  const product = (await api.products()).find(item => item.id === data.preconditions.cart.productId);
  if (!product) throw new Error('The prepared product is absent from the catalog.');
  data.expected.submission.notification = expect.stringMatching(new RegExp(data.expected.notificationPattern));
  data.expected.details.total = formatMoney(product.price * data.preconditions.cart.quantity, data.expected.money);
  data.expected.messages.submission = formatMessage(data.expected.messages.submission, { pattern: data.expected.notificationPattern }, data.expected.money.locale);
  data.expected.messages.details = formatMessage(data.expected.messages.details, { total: data.expected.details.total }, data.expected.money.locale);
});

test('CHECKOUT-002 | Place a pickup order without an address', { tag: [Tags.UI, Tags.CHECKOUT, Tags.SCREENSHOTS] }, async ({ page, data, checkoutPage, orderPage, shopPage }) => {
  await test.step('Entry point: open checkout', async () => {
    await page.goto(Routes.checkout);
  });

  await test.step('1. Choose pickup and submit the order.', async () => {
    await checkoutPage.recipientName.fill(data.input.name);
    await checkoutPage.pickup.check();
    await checkoutPage.placeOrder.click();
    const actual = { notification: await shopPage.notification.innerText(), confirmation: await orderPage.confirmation.innerText() };
    await expect(actual, data.expected.messages.submission).toEqual(data.expected.submission);
  });

  await test.step('2. Check the pickup recipient and total.', async () => {
    const actual = { recipient: await orderPage.recipientName.innerText(), pickup: await orderPage.pickupPoint.innerText(), total: await orderPage.total.innerText() };
    await expect(actual, data.expected.messages.details).toEqual(data.expected.details);
  });
});
