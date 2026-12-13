import { createTest, expect } from '@forma/framework/tabs-test';
import { uniqueEmail } from '@forma/framework/data';
import { formatMoney, formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './E2E-TABS-003.data.json' with { type: 'json' };

const test = createTest(testData);

test.beforeEach('Preconditions', async ({ api, data }) => {
  const buyer = await api.registerBuyer(uniqueEmail(data.preconditions.buyerEmail));
  await api.addToCart(data.preconditions.cart);
  const product = (await api.products()).find(item => item.id === data.input.product.id);
  const variant = product?.variants.find(item => item.id === data.input.product.variantId);
  if (!product || !variant) throw new Error('The two-tab checkout reference product is missing.');
  const quantity = data.input.product.quantity;
  const price = formatMoney(product.price, data.expected.money);
  const subtotal = product.price * quantity;
  const shipping = subtotal >= data.expected.delivery.freeFromSubtotal ? 0 : data.expected.delivery.cost;
  const total = formatMoney(subtotal + shipping, data.expected.money);
  data.expected.replacementNames[0] = product.name;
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

test('E2E-TABS-003 | Prevent a stale quantity action from restoring a removed item and buy a replacement', { tag: [Tags.E2E, Tags.MULTITAB, Tags.CART, Tags.CHECKOUT] }, async ({ page, secondTab, data, cartPage, shopPage, productPage, checkoutPage, orderPage, accountPage }) => {
  await test.step('Entry point: open the bag in two tabs', async () => {
    await Promise.all([page.goto(Routes.cart), secondTab.page.goto(Routes.cart)]);
  });

  await test.step('1. Read the bag quantity in tab A.', async () => {
    const initialQuantity = await cartPage.quantity.innerText();
    await expect(initialQuantity, 'Tab A should hold the old two-unit bag before removal.').toBe(data.expected.quantity);
  });

  await test.step('2. Remove the shared bag item in tab B.', async () => {
    await secondTab.cart.remove.click();
    await expect(secondTab.shop.emptyTitle, 'Removing the only item in tab B should display Your bag is empty.').toHaveText(data.expected.emptyTitle);
    await expect(secondTab.shop.bag, 'Tab B should show a zero bag count after removal.').toHaveAttribute('aria-label', data.expected.emptyBag);
  });

  await test.step('3. Increase the removed item quantity in the stale tab A.', async () => {
    await cartPage.increase.click();
    await expect(shopPage.notification, 'The stale quantity update should report This item is no longer in your bag.').toHaveText(data.expected.error);
    await expect(cartPage.quantity, 'The rejected update should not display an increment to three.').toHaveText(data.expected.quantity);
  });

  await test.step('4. Add a different product in tab A and inspect the resulting bag.', async () => {
    await page.goto(Routes.product(data.input.product.id));
    await productPage.colour(data.input.product.colour).click();
    await productPage.size(data.input.product.size).click();
    await productPage.addToBag.click();
    await expect(shopPage.dialogNotification, 'Adding the replacement should display Added to bag.').toHaveText(data.expected.added);
    await expect(cartPage.name, 'The current bag should contain only the replacement product; the removed Core Tee should not return.').toHaveText(data.expected.replacementNames);
    await expect(cartPage.quantity, 'The replacement should have quantity one.').toHaveText(data.expected.replacementQuantity);
    await expect(shopPage.bag, 'The current bag should contain one unit after adding the replacement.').toHaveAttribute('aria-label', data.expected.bagLabel);
  });

  await test.step('5. Purchase only the replacement through tab A.', async () => {
    await cartPage.openFull.click();
    await cartPage.checkout.click();
    await checkoutPage.fillContactDetails(data.input.contact);
    await checkoutPage.standardDelivery.check();
    await checkoutPage.fillShippingAddress(data.input.shippingAddress);
    await checkoutPage.placeOrder.click();
    await expect(orderPage.successNotification, 'The purchase should display a confirmation notification with an FM order number.').toHaveText(new RegExp(data.expected.notificationPattern));
    await expect(orderPage.confirmation, 'The completed purchase should display Order confirmed.').toHaveText(data.expected.confirmation);
    await expect(orderPage.number, 'The created order should have an FM number followed by digits.').toHaveText(new RegExp(data.expected.numberPattern));
  });

  await test.step('6. Verify the replacement order without the removed item.', async () => {
    data.expected.confirmedNumber = await orderPage.number.innerText();
    data.expected.history.number = formatMessage(data.expected.history.number, { number: String(data.expected.confirmedNumber) }, data.expected.money.locale);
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

  await test.step('7. Open order history in tab A and count purchases.', async () => {
    await orderPage.history.click();
    await expect(accountPage.orders, 'Order history should contain exactly one completed purchase.').toHaveCount(data.expected.history.count);
  });

  await test.step('8. Match the history entry to the confirmed purchase.', async () => {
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
