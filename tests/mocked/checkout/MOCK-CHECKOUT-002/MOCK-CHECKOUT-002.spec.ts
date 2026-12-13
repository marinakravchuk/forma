import { createTest, expect } from '@forma/framework/mocked-test';
import { uniqueEmail } from '@forma/framework/data';
import { formatMoney, formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './MOCK-CHECKOUT-002.data.json' with { type: 'json' };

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
  const variant = product.variants.find(item => item.id === data.preconditions.cart.variantId);
  if (!variant) throw new Error('The checkout variant is missing from the catalog.');
  const price = formatMoney(product.price, data.expected.money);
  data.expected.order.names[0] = product.name;
  data.expected.order.variants[0] = formatMessage(data.expected.order.variants[0], { size: variant.size, color: variant.color }, data.expected.money.locale);
  data.expected.order.quantities[0] = formatMessage(data.expected.order.quantities[0], { quantity, price }, data.expected.money.locale);
  data.expected.order.total = total;
  data.expected.messages.order = formatMessage(data.expected.messages.order, { quantity, name: product.name, size: variant.size, color: variant.color, price, total }, data.expected.money.locale);
  checkoutMock.holdNextOrder();
});

test('MOCK-CHECKOUT-002 | Lock checkout while an order request is pending', { tag: [Tags.MOCKED, Tags.CHECKOUT] }, async ({ page, data, checkoutPage, shopPage, orderPage, checkoutMock }) => {
  await test.step('Entry point: open checkout', async () => {
    await page.goto(Routes.checkout);
  });

  await test.step('1. Fill checkout and submit the order.', async () => {
    await checkoutPage.fillContactDetails(data.input.contact);
    await checkoutPage.standardDelivery.check();
    await checkoutPage.fillShippingAddress(data.input.shippingAddress);
    await checkoutPage.placeOrder.click();
    await checkoutMock.waitForHeldOrder();
    await expect(checkoutPage.placeOrder, 'The submit button should display Placing order… while the request is pending.').toHaveText(data.expected.pendingText);
    await expect(checkoutPage.placeOrder, 'The submit button should be disabled while the request is pending.').toBeDisabled();
    await expect(checkoutPage.recipientName, 'The recipient name should be disabled while the request is pending.').toBeDisabled();
    await expect(checkoutPage.streetAddress, 'The street address should be disabled while the request is pending.').toBeDisabled();
    await expect(checkoutPage.city, 'The city should be disabled while the request is pending.').toBeDisabled();
    await expect(checkoutPage.postcode, 'The postcode should be disabled while the request is pending.').toBeDisabled();
    await expect(checkoutPage.standardDelivery, 'Standard delivery should be disabled while the request is pending.').toBeDisabled();
    await expect(checkoutPage.pickup, 'Pickup should be disabled while the request is pending.').toBeDisabled();
    await expect(orderPage.confirmation, 'No order confirmation should appear before the request completes.').toHaveCount(data.expected.confirmationCount);
  });

  await test.step('2. Release the pending request and complete checkout.', async () => {
    checkoutMock.releaseOrder();
    await expect(orderPage.successNotification, 'The notification should confirm an order numbered FM- followed by digits.').toHaveText(new RegExp(data.expected.notificationPattern));
    await expect(orderPage.confirmation, 'The confirmation heading should display Order confirmed.').toHaveText(data.expected.confirmation);
    await expect(checkoutPage.error, 'The checkout error should be absent after successful submission.').toHaveCount(data.expected.errorCount);
  });

  await test.step('3. Check the confirmed order details.', async () => {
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
