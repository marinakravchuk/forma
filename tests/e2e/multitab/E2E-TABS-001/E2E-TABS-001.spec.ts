import { createTest, expect } from '@forma/framework/tabs-test';
import { uniqueEmail } from '@forma/framework/data';
import { formatMoney, formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './E2E-TABS-001.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  const buyer = await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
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

test('E2E-TABS-001 | Reject a stale checkout after the same bag was purchased in another tab', { tag: [Tags.E2E, Tags.MULTITAB, Tags.CHECKOUT] }, async ({ page, secondTab, data, checkoutPage, orderPage, accountPage, shopPage }) => {
  await test.step('Entry point: open checkout in two tabs', async () => {
    await Promise.all([page.goto(Routes.checkout), secondTab.page.goto(Routes.checkout)]);
  });

  await test.step('1. Fill both checkout forms for the same buyer and bag.', async () => {
    await checkoutPage.fillContactDetails(data.input.contact);
    await checkoutPage.standardDelivery.check();
    await checkoutPage.fillShippingAddress(data.input.shippingAddress);
    await secondTab.checkout.fillContactDetails(data.input.contact);
    await secondTab.checkout.standardDelivery.check();
    await secondTab.checkout.fillShippingAddress(data.input.shippingAddress);
    const first = {
      name: await checkoutPage.recipientName.inputValue(),
      email: await checkoutPage.accountEmail.inputValue(),
      street: await checkoutPage.streetAddress.inputValue(),
      city: await checkoutPage.city.inputValue(),
      postcode: await checkoutPage.postcode.inputValue(),
      submit: await checkoutPage.placeOrder.innerText(),
    };
    const second = {
      name: await secondTab.checkout.recipientName.inputValue(),
      email: await secondTab.checkout.accountEmail.inputValue(),
      street: await secondTab.checkout.streetAddress.inputValue(),
      city: await secondTab.checkout.city.inputValue(),
      postcode: await secondTab.checkout.postcode.inputValue(),
      submit: await secondTab.checkout.placeOrder.innerText(),
    };
    await expect(first, data.expected.messages.form).toEqual(data.expected.form);
    await expect(second, data.expected.messages.form).toEqual(data.expected.form);
  });

  await test.step('2. Complete the purchase in tab A.', async () => {
    await checkoutPage.placeOrder.click();
    await expect(orderPage.successNotification, 'The purchase should display a confirmation notification with an FM order number.').toHaveText(new RegExp(data.expected.notificationPattern));
    await expect(orderPage.confirmation, 'The completed purchase should display Order confirmed.').toHaveText(data.expected.confirmation);
    await expect(orderPage.number, 'The created order should have an FM number followed by digits.').toHaveText(new RegExp(data.expected.numberPattern));
  });

  await test.step('3. Submit the already-filled checkout in tab B.', async () => {
    data.expected.confirmedNumber = await orderPage.number.innerText();
    data.expected.history.number = formatMessage(data.expected.history.number, { number: String(data.expected.confirmedNumber) }, data.expected.money.locale);
    await secondTab.checkout.placeOrder.click();
    await expect(secondTab.checkout.error, 'Tab B should reject the consumed bag with Add items to your bag first.').toHaveText(data.expected.error);
    await expect(secondTab.shop.notification, 'Tab B should display the same empty-bag rejection notification.').toHaveText(data.expected.error);
    await expect(secondTab.order.confirmation, 'The stale submission should not produce a second confirmation.').toHaveCount(data.expected.absent);
  });

  await test.step('4. Compare the retained form in tab B and the confirmation in tab A.', async () => {
    const actual = {
      name: await secondTab.checkout.recipientName.inputValue(),
      email: await secondTab.checkout.accountEmail.inputValue(),
      street: await secondTab.checkout.streetAddress.inputValue(),
      city: await secondTab.checkout.city.inputValue(),
      postcode: await secondTab.checkout.postcode.inputValue(),
      submit: await secondTab.checkout.placeOrder.innerText(),
    };
    await expect(actual, data.expected.messages.form).toEqual(data.expected.form);
    await expect(orderPage.number, 'The successful tab should retain the original confirmed order number.').toHaveText(String(data.expected.confirmedNumber));
  });

  await test.step('5. Verify the original purchase details in tab A.', async () => {
    const rows = await orderPage.itemRows.all();
    const actual = {
      names: await Promise.all(rows.map(row => orderPage.itemName(row).innerText())),
      variants: await Promise.all(rows.map(row => orderPage.itemVariant(row).innerText())),
      quantities: await Promise.all(rows.map(row => orderPage.itemQuantityAndPrice(row).innerText())),
      recipient: await orderPage.recipientName.innerText(),
      address: await orderPage.address.innerText(),
      total: await orderPage.total.innerText(),
      bagLabel: await shopPage.bag.getAttribute('aria-label'),
    };
    await expect(actual, data.expected.messages.order).toEqual(data.expected.order);
  });

  await test.step('6. Open order history in tab A and count purchases.', async () => {
    await orderPage.history.click();
    await expect(accountPage.orders, 'Order history should contain exactly one completed purchase.').toHaveCount(data.expected.history.count);
  });

  await test.step('7. Match the history entry to the confirmed purchase.', async () => {
    const actual = {
      count: await accountPage.orders.count(),
      number: await accountPage.orderNumbers.innerText(),
      total: await accountPage.orderTotals.innerText(),
      quantity: await accountPage.orderQuantities.innerText(),
      status: await accountPage.orderStatuses.innerText(),
    };
    await expect(actual, data.expected.messages.history).toEqual(data.expected.history);
  });
});
