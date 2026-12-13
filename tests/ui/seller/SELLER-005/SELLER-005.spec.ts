import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './SELLER-005.data.json' with { type: 'json' };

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
  const changed = await api.changeOrderStatus({ orderId: data.expected.orderId, status: data.preconditions.status });
  if (!changed.ok) throw new Error(JSON.stringify(changed.error));
});

test('SELLER-005 | Cancel a processing order and show refunded payment', { tag: [Tags.UI, Tags.SELLER] }, async ({ page, data, sellerPage, shopPage }) => {
  await test.step('Entry point: open seller orders', async () => {
    await page.goto(Routes.sellerOrders);
  });

  await test.step('1. Cancel the processing order.', async () => {
    await sellerPage.orderStatus(data.expected.orderId).selectOption(data.input.status);
    await expect(sellerPage.orderStatus(data.expected.orderId), 'The order should immediately change to cancelled.').toHaveValue(data.input.status);
    await expect(shopPage.notification, 'Cancellation should display Order status updated.').toHaveText(data.expected.notification);
    await expect(sellerPage.orderStatus(data.expected.orderId), 'The cancelled order status control should be disabled.').toBeDisabled();
  });

  await test.step('2. Inspect the cancelled order payment.', async () => {
    await sellerPage.expandOrder(data.expected.orderId).click();
    const actual = { payment: await sellerPage.orderPayment(data.expected.orderId).innerText(), options: await sellerPage.orderOptions(data.expected.orderId).allTextContents() };
    await expect(actual, 'Order details should display Payment: Refunded, and Cancelled should be the only status.').toEqual({ payment: data.expected.payment, options: data.expected.options });
  });
});
