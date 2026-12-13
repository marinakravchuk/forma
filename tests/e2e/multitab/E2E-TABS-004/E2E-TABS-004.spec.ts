import { createTest, expect } from '@forma/framework/tabs-test';
import { uniqueEmail } from '@forma/framework/data';
import { formatMoney, formatMessage } from '@forma/framework/format';
import { Tags } from '@forma/framework/constants';
import { Routes } from '@forma/framework/routes';
import testData from './E2E-TABS-004.data.json' with { type: 'json' };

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

test('E2E-TABS-004 | Submit the same checkout concurrently from two tabs without duplicating the purchase', { tag: [Tags.E2E, Tags.MULTITAB, Tags.CHECKOUT] }, async ({ page, secondTab, data, checkoutPage, orderPage, accountPage, shopPage }) => {
  const tabA = { order: orderPage, shop: shopPage, account: accountPage, rejectedCheckout: secondTab.checkout };
  const tabB = { order: secondTab.order, shop: secondTab.shop, account: secondTab.account, rejectedCheckout: checkoutPage };
  let completed = tabA;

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

  await test.step('2. Submit both checkout forms concurrently.', async () => {
    await Promise.all([checkoutPage.placeOrder.click(), secondTab.checkout.placeOrder.click()]);
    await expect(orderPage.confirmation.or(checkoutPage.error).describe('tab A checkout outcome'), 'Tab A should reach either order confirmation or the consumed-bag rejection.').toHaveText(new RegExp(data.expected.terminalPattern));
    await expect(secondTab.order.confirmation.or(secondTab.checkout.error).describe('tab B checkout outcome'), 'Tab B should reach either order confirmation or the consumed-bag rejection.').toHaveText(new RegExp(data.expected.terminalPattern));
  });

  await test.step('3. Compare both outcomes and validate the confirmed order number.', async () => {
    const first = { confirmation: await orderPage.confirmation.allTextContents(), errors: await checkoutPage.error.allTextContents() };
    const second = { confirmation: await secondTab.order.confirmation.allTextContents(), errors: await secondTab.checkout.error.allTextContents() };
    const actual = [first, second].sort((a, b) => b.confirmation.length - a.confirmation.length);
    completed = first.confirmation.length ? tabA : tabB;
    await expect(actual, 'Exactly one tab should confirm the order and the other should report the empty-bag error, regardless of which click wins.').toEqual(data.expected.outcomes);
    await expect(completed.order.number, 'The successful tab should show an FM order number followed by digits.').toHaveText(new RegExp(data.expected.numberPattern));
  });

  await test.step('4. Inspect the successful purchase and the rejected form.', async () => {
    data.expected.history.number = formatMessage(data.expected.history.number, { number: await completed.order.number.innerText() }, data.expected.money.locale);
    const rows = await completed.order.itemRows.all();
    const actual = {
      names: await Promise.all(rows.map(row => completed.order.itemName(row).innerText())),
      variants: await Promise.all(rows.map(row => completed.order.itemVariant(row).innerText())),
      quantities: await Promise.all(rows.map(row => completed.order.itemQuantityAndPrice(row).innerText())),
      recipient: await completed.order.recipientName.innerText(),
      address: await completed.order.address.innerText(),
      total: await completed.order.total.innerText(),
      bagLabel: await completed.shop.bag.getAttribute('aria-label'),
    };
    const form = {
      name: await completed.rejectedCheckout.recipientName.inputValue(),
      email: await completed.rejectedCheckout.accountEmail.inputValue(),
      street: await completed.rejectedCheckout.streetAddress.inputValue(),
      city: await completed.rejectedCheckout.city.inputValue(),
      postcode: await completed.rejectedCheckout.postcode.inputValue(),
      submit: await completed.rejectedCheckout.placeOrder.innerText(),
    };
    await expect(actual, data.expected.messages.order).toEqual(data.expected.order);
    await expect(form, data.expected.messages.form).toEqual(data.expected.form);
  });

  await test.step('5. Open order history in the successful tab and count purchases.', async () => {
    await completed.order.history.click();
    await expect(completed.account.orders, 'Order history should contain exactly one completed purchase after two concurrent submissions.').toHaveCount(data.expected.history.count);
  });

  await test.step('6. Match the history entry to the confirmed purchase.', async () => {
    const actual = {
      count: await completed.account.orders.count(),
      number: await completed.account.orderNumbers.innerText(),
      total: await completed.account.orderTotals.innerText(),
      quantity: await completed.account.orderQuantities.innerText(),
      status: await completed.account.orderStatuses.innerText(),
    };
    await expect(actual, data.expected.messages.history).toEqual(data.expected.history);
  });
});
