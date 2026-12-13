import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './SELLER-004.data.json' with { type: 'json' };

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
});

test('SELLER-004 | Process, ship and deliver an order through the dashboard', { tag: [Tags.UI, Tags.SELLER, Tags.SCREENSHOTS] }, async ({ page, data, sellerPage, shopPage }) => {
  await test.step('Entry point: open seller orders', async () => {
    await page.goto(Routes.sellerOrders);
  });

  await test.step('1. Process the new order.', async () => {
    const transition = data.expected.transitions[0];
    await sellerPage.orderStatus(data.expected.orderId).selectOption(data.input.statuses[0]);
    await expect(sellerPage.orderStatus(data.expected.orderId), `The selected order status should be ${transition.status}.`).toHaveValue(transition.status);
  });

  await test.step('2. Check the notification and available statuses after processing.', async () => {
    const transition = data.expected.transitions[0];
    const actual = { notification: await shopPage.notification.innerText(), options: await sellerPage.orderOptions(data.expected.orderId).allTextContents() };
    await expect(actual, transition.message).toEqual({ notification: data.expected.notification, options: transition.options });
  });

  await test.step('3. Ship the processed order.', async () => {
    const transition = data.expected.transitions[1];
    await sellerPage.orderStatus(data.expected.orderId).selectOption(data.input.statuses[1]);
    await expect(sellerPage.orderStatus(data.expected.orderId), `The selected order status should be ${transition.status}.`).toHaveValue(transition.status);
  });

  await test.step('4. Check the notification and available statuses after shipping.', async () => {
    const transition = data.expected.transitions[1];
    const actual = { notification: await shopPage.notification.innerText(), options: await sellerPage.orderOptions(data.expected.orderId).allTextContents() };
    await expect(actual, transition.message).toEqual({ notification: data.expected.notification, options: transition.options });
  });

  await test.step('5. Mark the shipped order as delivered.', async () => {
    const transition = data.expected.transitions[2];
    await sellerPage.orderStatus(data.expected.orderId).selectOption(data.input.statuses[2]);
    await expect(sellerPage.orderStatus(data.expected.orderId), `The selected order status should be ${transition.status}.`).toHaveValue(transition.status);
  });

  await test.step('6. Check the notification and available statuses after delivery.', async () => {
    const transition = data.expected.transitions[2];
    const actual = { notification: await shopPage.notification.innerText(), options: await sellerPage.orderOptions(data.expected.orderId).allTextContents() };
    await expect(actual, transition.message).toEqual({ notification: data.expected.notification, options: transition.options });
    await expect(sellerPage.orderStatus(data.expected.orderId), 'The delivered order status control should be disabled.').toBeDisabled();
  });
});
