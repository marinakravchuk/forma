import { createTest, expect } from '@forma/framework';
import { uniqueEmail } from '@forma/framework/data';
import { formatMoney, formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './E2E-ACCOUNT-001.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  data.preconditions.owner.email = uniqueEmail(data.preconditions.owner.email);
  data.preconditions.viewer.email = uniqueEmail(data.preconditions.viewer.email);
  const owner = await api.register(data.preconditions.owner);
  await api.addToCart(data.preconditions.cart);
  const product = (await api.products()).find(item => item.id === data.preconditions.cart.productId);
  const variant = product?.variants.find(item => item.id === data.preconditions.cart.variantId);
  if (!product || !variant) throw new Error('The private-order reference product is missing.');
  const created = await api.createOrder(data.preconditions.checkout);
  if (!created.ok) throw new Error(JSON.stringify(created.error));
  const viewer = await api.register(data.preconditions.viewer);
  await api.login({ email: owner.email, password: data.preconditions.owner.password });
  data.input.owner.email = owner.email;
  data.input.owner.password = data.preconditions.owner.password;
  data.input.viewer.email = viewer.email;
  data.input.viewer.password = data.preconditions.viewer.password;
  data.expected.orderId = created.data.id;
  data.expected.details.number = created.data.number;
  data.expected.historyNumber = formatMessage(data.expected.historyNumber, { number: created.data.number }, data.expected.money.locale);
  data.expected.ownerGreeting = formatMessage(data.expected.ownerGreeting, { name: owner.name }, data.expected.money.locale);
  data.expected.viewerGreeting = formatMessage(data.expected.viewerGreeting, { name: viewer.name }, data.expected.money.locale);
  data.expected.viewerLabel = formatMessage(data.expected.viewerLabel, { name: viewer.name }, data.expected.money.locale);
  const quantity = data.preconditions.cart.quantity;
  const subtotal = product.price * quantity;
  const shipping = subtotal >= data.expected.delivery.freeFromSubtotal ? 0 : data.expected.delivery.cost;
  const price = formatMoney(product.price, data.expected.money);
  const total = formatMoney(subtotal + shipping, data.expected.money);
  data.expected.details.names[0] = product.name;
  data.expected.details.variants[0] = formatMessage(data.expected.details.variants[0], { size: variant.size, color: variant.color }, data.expected.money.locale);
  data.expected.details.quantities[0] = formatMessage(data.expected.details.quantities[0], { quantity, price }, data.expected.money.locale);
  data.expected.details.total = total;
  data.expected.message = formatMessage(data.expected.message, { name: product.name, quantity, size: variant.size, color: variant.color, price, total }, data.expected.money.locale);
});

test('E2E-ACCOUNT-001 | Keep a private order hidden across account switches and direct navigation', { tag: [Tags.E2E, Tags.AUTH, Tags.ORDER] }, async ({ page, data, accountPage, authDialog, shopPage, orderPage }) => {
  await test.step('Entry point: open account', async () => {
    await page.goto(Routes.account);
  });

  await test.step('1. Find the prepared order in the owner history.', async () => {
    const historyNumber = await accountPage.orderNumbers.innerText();
    await expect(historyNumber, 'The owner history should contain the prepared order number.').toBe(data.expected.historyNumber);
  });

  await test.step('2. Open the order as its owner.', async () => {
    await accountPage.orderNumbers.click();
    await expect(orderPage.number, 'The owner should be allowed to open the prepared order.').toHaveText(data.expected.details.number);
    await expect(orderPage.address, 'The owner should see Calle Private 27 and Madrid, 28002.').toHaveText(data.expected.details.address, { useInnerText: true });
  });

  await test.step('3. Sign out of the owner account.', async () => {
    await orderPage.history.click();
    await accountPage.logout.click();
    await expect(shopPage.notification, 'Signing out should display Signed out.').toHaveText(data.expected.signedOut);
    await expect(shopPage.account, 'The header should return to Sign in to your account.').toHaveAttribute('aria-label', data.expected.guestLabel);
  });

  await test.step('4. Sign in as a different buyer and inspect their history.', async () => {
    await shopPage.account.click();
    await authDialog.fillSignIn(data.input.viewer);
    await authDialog.submit.click();
    await expect(accountPage.greeting, 'The account should welcome Blair Viewer.').toHaveText(data.expected.viewerGreeting);
    await expect(shopPage.emptyTitle, 'The second buyer should see No orders yet.').toHaveText(data.expected.noOrders);
    await expect(accountPage.orders, 'The owner order should not leak into the second buyer history.').toHaveCount(data.expected.absent);
  });

  await test.step('5. Attempt to open the owner order by its direct URL.', async () => {
    await page.goto(Routes.order(data.expected.orderId));
    await expect(shopPage.emptyTitle, 'A different authenticated buyer should see Order unavailable.').toHaveText(data.expected.unavailable);
    await expect(shopPage.account, 'The denied page should still identify the authenticated buyer Blair Viewer.').toHaveAttribute('aria-label', data.expected.viewerLabel);
    await expect(orderPage.number, 'The denied page should not render the private order number.').toHaveCount(data.expected.absent);
    await expect(orderPage.items, 'The denied page should not render private purchased items.').toHaveCount(data.expected.absent);
    await expect(orderPage.deliveryDetails, 'The denied page should not render the private delivery address.').toHaveCount(data.expected.absent);
    await expect(orderPage.download, 'The denied page should not offer the private confirmation download.').toHaveCount(data.expected.absent);
  });

  await test.step('6. Sign out of the second buyer account.', async () => {
    await shopPage.account.click();
    await shopPage.accountOrders.click();
    await accountPage.logout.click();
    await expect(shopPage.account, 'The header should offer Sign in to your account after Blair signs out.').toHaveAttribute('aria-label', data.expected.guestLabel);
  });

  await test.step('7. Return to the owner account and inspect its history.', async () => {
    await shopPage.account.click();
    await authDialog.fillSignIn(data.input.owner);
    await authDialog.submit.click();
    await expect(accountPage.greeting, 'Signing back in should welcome Alex Owner.').toHaveText(data.expected.ownerGreeting);
    await expect(accountPage.orders, 'The owner should still have exactly one order after the denied access attempt.').toHaveCount(data.expected.ownerOrderCount);
    await expect(accountPage.orderNumbers, 'The original order should remain in the owner history.').toHaveText(data.expected.historyNumber);
  });

  await test.step('8. Reopen the original order as its owner.', async () => {
    await accountPage.orderNumbers.click();
    await expect(orderPage.number, 'The original order should remain accessible to its owner.').toHaveText(data.expected.details.number);
  });

  await test.step('9. Compare the original purchase and delivery details.', async () => {
    const rows = await orderPage.itemRows.all();
    const actual = { number: await orderPage.number.innerText(), names: await Promise.all(rows.map(row => orderPage.itemName(row).innerText())), variants: await Promise.all(rows.map(row => orderPage.itemVariant(row).innerText())), quantities: await Promise.all(rows.map(row => orderPage.itemQuantityAndPrice(row).innerText())), recipient: await orderPage.recipientName.innerText(), address: await orderPage.address.innerText(), total: await orderPage.total.innerText() };
    await expect(actual, data.expected.message).toEqual(data.expected.details);
  });
});
