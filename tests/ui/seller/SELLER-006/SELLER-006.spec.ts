import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './SELLER-006.data.json' with { type: 'json' };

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
  data.expected.newNumber = response.data.number;
  await api.loginBuyer(response.data.customer.email);
  await api.addToCart({ productId: product.id, variantId: product.variants[0].id, quantity: data.preconditions.quantity });
  const second = await api.createOrder(data.preconditions.checkout);
  if (!second.ok) throw new Error(JSON.stringify(second.error));
  await api.loginSeller(sellerEmail);
  const changed = await api.changeOrderStatus({ orderId: second.data.id, status: data.preconditions.secondStatus });
  if (!changed.ok) throw new Error(JSON.stringify(changed.error));
  data.expected.processingNumber = second.data.number;
});

test('SELLER-006 | Filter the seller order list by status', { tag: [Tags.UI, Tags.SELLER] }, async ({ page, data, sellerPage }) => {
  await test.step('Entry point: open seller orders', async () => {
    await page.goto(Routes.sellerOrders);
  });

  await test.step('1. Filter new orders.', async () => {
    await sellerPage.orderFilter.selectOption(data.input.newStatus);
    await expect(sellerPage.orderNumbers, 'The new-order filter should show only the prepared new order.').toHaveText([data.expected.newNumber]);
    await expect(sellerPage.orderCount, 'The new-order filter should show 1 orders.').toHaveText(data.expected.one);
  });

  await test.step('2. Filter processing orders.', async () => {
    await sellerPage.orderFilter.selectOption(data.input.processingStatus);
    await expect(sellerPage.orderNumbers, 'The processing filter should show only the prepared processing order.').toHaveText([data.expected.processingNumber]);
    await expect(sellerPage.orderCount, 'The processing filter should show 1 orders.').toHaveText(data.expected.one);
  });

  await test.step('3. Show all shop orders.', async () => {
    await sellerPage.orderFilter.selectOption(data.input.all);
    await expect(sellerPage.orderCount, 'All statuses should show 2 orders.').toHaveText(data.expected.two);
  });

  await test.step('4. Compare the displayed order numbers with the prepared orders.', async () => {
    const actual = (await sellerPage.orderNumbers.allInnerTexts()).sort();
    await expect(actual, 'The complete list should contain exactly the prepared new and processing order numbers.').toEqual([data.expected.newNumber, data.expected.processingNumber].sort());
  });
});
