import { createTest, expect } from '@forma/framework/tabs-test';
import { uniqueEmail } from '@forma/framework/data';
import { formatMoney, formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './E2E-TABS-002.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  data.preconditions.buyer.email = uniqueEmail(data.preconditions.buyer.email);
  const buyer = await api.register(data.preconditions.buyer);
  data.input.credentials.email = buyer.email;
  data.input.credentials.password = data.preconditions.buyer.password;
  data.expected.greeting = formatMessage(data.expected.greeting, { name: buyer.name }, data.expected.money.locale);
  await api.addToCart(data.preconditions.cart);
  const product = (await api.products()).find(item => item.id === data.preconditions.cart.productId);
  const variant = product?.variants.find(item => item.id === data.preconditions.cart.variantId);
  if (!product || !variant) throw new Error('The two-tab checkout reference product is missing.');
  const quantity = data.preconditions.cart.quantity;
  const price = formatMoney(product.price, data.expected.money);
  const subtotal = product.price * quantity;
  const shipping = subtotal >= data.expected.delivery.freeFromSubtotal ? 0 : data.expected.delivery.cost;
  const total = formatMoney(subtotal + shipping, data.expected.money);
  data.expected.form.email = buyer.email;
  data.expected.form.submit = formatMessage(data.expected.form.submit, { total }, data.expected.money.locale);
  data.expected.order.names[0] = product.name;
  data.expected.order.variants[0] = formatMessage(data.expected.order.variants[0], { size: variant.size, color: variant.color }, data.expected.money.locale);
  data.expected.order.quantities[0] = formatMessage(data.expected.order.quantities[0], { quantity, price }, data.expected.money.locale);
  data.expected.order.total = total;
  data.expected.history.total = total;
  data.expected.history.quantity = formatMessage(data.expected.history.quantity, { quantity }, data.expected.money.locale);
  data.expected.bagLabel = formatMessage(data.expected.bagLabel, { quantity }, data.expected.money.locale);
  const values = { name: product.name, size: variant.size, color: variant.color, quantity, price, total, submit: data.expected.form.submit };
  for (const key of Object.keys(data.expected.messages)) {
    data.expected.messages[key] = formatMessage(String(data.expected.messages[key]), values, data.expected.money.locale);
  }
});

test('E2E-TABS-002 | Revoke stale checkout authorization across tabs and recover after sign-in', { tag: [Tags.E2E, Tags.MULTITAB, Tags.AUTH, Tags.CHECKOUT] }, async ({ page, secondTab, data, checkoutPage, orderPage }) => {
  await test.step('Entry point: open checkout in tab A and account in tab B', async () => {
    await Promise.all([page.goto(Routes.checkout), secondTab.page.goto(Routes.account)]);
  });

  await test.step('1. Fill checkout in tab A before the session changes.', async () => {
    await checkoutPage.fillContactDetails(data.input.contact);
    await checkoutPage.standardDelivery.check();
    await checkoutPage.fillShippingAddress(data.input.shippingAddress);
    const actual = {
      name: await checkoutPage.recipientName.inputValue(),
      email: await checkoutPage.accountEmail.inputValue(),
      street: await checkoutPage.streetAddress.inputValue(),
      city: await checkoutPage.city.inputValue(),
      postcode: await checkoutPage.postcode.inputValue(),
      submit: await checkoutPage.placeOrder.innerText(),
    };
    await expect(actual, data.expected.messages.form).toEqual(data.expected.form);
    await expect(secondTab.account.greeting, 'Tab B should identify the same buyer Alex Tabs.').toHaveText(data.expected.greeting);
  });

  await test.step('2. Sign out in tab B.', async () => {
    await secondTab.account.logout.click();
    await expect(secondTab.shop.notification, 'Tab B should display Signed out.').toHaveText(data.expected.signedOut);
    await expect(secondTab.shop.account, 'Tab B should offer Sign in to your account.').toHaveAttribute('aria-label', data.expected.guestLabel);
  });

  await test.step('3. Attempt to submit the old checkout in tab A.', async () => {
    await checkoutPage.placeOrder.click();
    await expect(checkoutPage.error, 'Tab A should reject the signed-out session with Sign in to continue.').toHaveText(data.expected.error);
    await expect(orderPage.confirmation, 'The signed-out submission should not display order confirmation.').toHaveCount(data.expected.absent);
  });

  await test.step('4. Inspect the preserved checkout details in tab A.', async () => {
    const actual = {
      name: await checkoutPage.recipientName.inputValue(),
      email: await checkoutPage.accountEmail.inputValue(),
      street: await checkoutPage.streetAddress.inputValue(),
      city: await checkoutPage.city.inputValue(),
      postcode: await checkoutPage.postcode.inputValue(),
      submit: await checkoutPage.placeOrder.innerText(),
    };
    await expect(actual, data.expected.messages.form).toEqual(data.expected.form);
  });

  await test.step('5. Sign back in through tab B and inspect the preserved bag.', async () => {
    await secondTab.shop.account.click();
    await secondTab.authDialog.fillSignIn(data.input.credentials);
    await secondTab.authDialog.submit.click();
    await expect(secondTab.account.greeting, 'Signing back in should welcome Alex Tabs.').toHaveText(data.expected.greeting);
    await expect(secondTab.shop.emptyTitle, 'The rejected signed-out checkout should leave the buyer with No orders yet.').toHaveText(data.expected.noOrders);
    await expect(secondTab.account.orders, 'No order should have been created by the unauthorized stale submission.').toHaveCount(data.expected.absent);
    await expect(secondTab.shop.bag, 'Signing back in should restore the original two-unit bag.').toHaveAttribute('aria-label', data.expected.bagLabel);
  });

  await test.step('6. Purchase the preserved bag through tab B.', async () => {
    await secondTab.shop.bag.click();
    await secondTab.cart.openFull.click();
    await secondTab.cart.checkout.click();
    await secondTab.checkout.fillContactDetails(data.input.contact);
    await secondTab.checkout.standardDelivery.check();
    await secondTab.checkout.fillShippingAddress(data.input.shippingAddress);
    await secondTab.checkout.placeOrder.click();
    await expect(secondTab.order.successNotification, 'The purchase should display a confirmation notification with an FM order number.').toHaveText(new RegExp(data.expected.notificationPattern));
    await expect(secondTab.order.confirmation, 'The completed purchase should display Order confirmed.').toHaveText(data.expected.confirmation);
    await expect(secondTab.order.number, 'The created order should have an FM number followed by digits.').toHaveText(new RegExp(data.expected.numberPattern));
  });

  await test.step('7. Verify the recovered purchase details in tab B.', async () => {
    data.expected.confirmedNumber = await secondTab.order.number.innerText();
    data.expected.history.number = formatMessage(data.expected.history.number, { number: String(data.expected.confirmedNumber) }, data.expected.money.locale);
    const rows = await secondTab.order.itemRows.all();
    const actual = {
      names: await Promise.all(rows.map(row => secondTab.order.itemName(row).innerText())),
      variants: await Promise.all(rows.map(row => secondTab.order.itemVariant(row).innerText())),
      quantities: await Promise.all(rows.map(row => secondTab.order.itemQuantityAndPrice(row).innerText())),
      recipient: await secondTab.order.recipientName.innerText(),
      address: await secondTab.order.address.innerText(),
      total: await secondTab.order.total.innerText(),
      bagLabel: await secondTab.shop.bag.getAttribute('aria-label'),
    };
    await expect(actual, data.expected.messages.order).toEqual(data.expected.order);
  });

  await test.step('8. Open order history in tab B and count purchases.', async () => {
    await secondTab.order.history.click();
    await expect(secondTab.account.orders, 'Order history should contain exactly one completed purchase.').toHaveCount(data.expected.history.count);
  });

  await test.step('9. Match the history entry to the confirmed purchase.', async () => {
    const actual = {
      count: await secondTab.account.orders.count(),
      number: await secondTab.account.orderNumbers.innerText(),
      total: await secondTab.account.orderTotals.innerText(),
      quantity: await secondTab.account.orderQuantities.innerText(),
      status: await secondTab.account.orderStatuses.innerText(),
    };
    await expect(actual, data.expected.messages.history).toEqual(data.expected.history);
  });
});
