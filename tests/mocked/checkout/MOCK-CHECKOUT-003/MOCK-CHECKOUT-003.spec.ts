import { createTest, expect } from '@forma/framework/mocked-test';
import { uniqueEmail } from '@forma/framework/data';
import { formatMoney, formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './MOCK-CHECKOUT-003.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data, checkoutMock }) => {
  await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.addToCart(data.preconditions.cart);
  const product = (await api.products()).find(item => item.id === data.preconditions.cart.productId);
  if (!product) throw new Error('The checkout product is missing from the catalog.');
  const quantity = data.preconditions.cart.quantity;
  const subtotal = product.price * quantity;
  const shipping = subtotal >= data.expected.standardDelivery.freeFromSubtotal ? 0 : data.expected.standardDelivery.cost;
  const total = formatMoney(subtotal + shipping, data.expected.money);
  data.expected.retained.productName = product.name;
  data.expected.retained.quantity = String(quantity);
  data.expected.retained.total = total;
  data.expected.retained.bagLabel = formatMessage(data.expected.retained.bagLabel, { quantity }, data.expected.money.locale);
  data.expected.submitButtonText = formatMessage(data.expected.submitButtonText, { total }, data.expected.money.locale);
  data.expected.messages.submit = formatMessage(data.expected.messages.submit, { submitButtonText: data.expected.submitButtonText }, data.expected.money.locale);
  data.expected.messages.retained = formatMessage(data.expected.messages.retained, { quantity, name: product.name, total, bagLabel: data.expected.retained.bagLabel }, data.expected.money.locale);
  data.expected.messages.error = formatMessage(data.expected.messages.error, { error: data.expected.error }, data.expected.money.locale);
  const variant = product.variants.find(item => item.id === data.preconditions.cart.variantId);
  if (!variant) throw new Error('The checkout variant is missing from the catalog.');
  const price = formatMoney(product.price, data.expected.money);
  data.expected.order.names[0] = product.name;
  data.expected.order.variants[0] = formatMessage(data.expected.order.variants[0], { size: variant.size, color: variant.color }, data.expected.money.locale);
  data.expected.order.quantities[0] = formatMessage(data.expected.order.quantities[0], { quantity, price }, data.expected.money.locale);
  data.expected.order.total = total;
  data.expected.messages.order = formatMessage(data.expected.messages.order, { quantity, name: product.name, size: variant.size, color: variant.color, price, total }, data.expected.money.locale);
  checkoutMock.failNextOrder(data.input.failure);
});

test('MOCK-CHECKOUT-003 | Submit an order successfully after a server error', { tag: [Tags.MOCKED, Tags.CHECKOUT, Tags.SCREENSHOTS] }, async ({ page, data, checkoutPage, cartPage, shopPage, orderPage, checkoutMock }) => {
  await test.step('Entry point: open checkout', async () => {
    await page.goto(Routes.checkout);
  });

  await test.step('1. Fill checkout and submit the order.', async () => {
    await checkoutPage.fillContactDetails(data.input.contact);
    await checkoutPage.standardDelivery.check();
    await checkoutPage.fillShippingAddress(data.input.shippingAddress);
    await checkoutPage.placeOrder.click();
    await expect(checkoutPage.error, data.expected.messages.error).toHaveText(data.expected.error);
    await expect(shopPage.notification, 'The error notification should repeat the checkout error.').toHaveText(data.expected.error);
    await expect(orderPage.confirmation, 'No order confirmation should appear after the failed submission.').toHaveCount(data.expected.confirmationCount);
  });

  await test.step('2. Check retained checkout data and retry controls.', async () => {
    const actual = {
      recipientName: await checkoutPage.recipientName.inputValue(),
      street: await checkoutPage.streetAddress.inputValue(),
      city: await checkoutPage.city.inputValue(),
      postcode: await checkoutPage.postcode.inputValue(),
      productName: await cartPage.name.innerText(),
      quantity: await cartPage.quantity.innerText(),
      total: await cartPage.total.innerText(),
      bagLabel: await shopPage.bag.getAttribute('aria-label'),
    };
    await expect(checkoutPage.placeOrder, 'The submit button should be enabled for another attempt.').toBeEnabled();
    await expect(checkoutPage.placeOrder, data.expected.messages.submit).toHaveText(data.expected.submitButtonText);
    await expect(checkoutPage.recipientName, 'The recipient name should remain editable after the failure.').toBeEditable();
    await expect(checkoutPage.standardDelivery, 'Standard delivery should remain selected after the failure.').toBeChecked();
    await expect(actual, data.expected.messages.retained).toEqual(data.expected.retained);
  });

  await test.step('3. Submit the retained checkout again.', async () => {
    await checkoutPage.placeOrder.click();
    await expect(orderPage.successNotification, 'The notification should confirm an order numbered FM- followed by digits.').toHaveText(new RegExp(data.expected.notificationPattern));
    await expect(orderPage.confirmation, 'The confirmation heading should display Order confirmed.').toHaveText(data.expected.confirmation);
    await expect(checkoutPage.error, 'The checkout error should be absent after successful submission.').toHaveCount(data.expected.errorCount);
  });

  await test.step('4. Check the confirmed order details.', async () => {
    const rows = await orderPage.itemRows.all();
    const actual = {
      recipientName: await orderPage.recipientName.innerText(),
      address: await orderPage.address.innerText(),
      names: await Promise.all(rows.map(row => orderPage.itemName(row).innerText())),
      variants: await Promise.all(rows.map(row => orderPage.itemVariant(row).innerText())),
      quantities: await Promise.all(rows.map(row => orderPage.itemQuantityAndPrice(row).innerText())),
      total: await orderPage.total.innerText(),
      bagLabel: await shopPage.bag.getAttribute('aria-label'),
    };
    await expect(orderPage.number, 'The order number should be FM- followed by digits.').toHaveText(new RegExp(data.expected.numberPattern));
    await expect(actual, data.expected.messages.order).toEqual(data.expected.order);
  });
});
